"""Thin async client for the Google Gemini REST API with structured JSON output."""

import json
import logging
import os
from typing import Any, Dict, List

import httpx

from .prompt import (
    RESPONSE_SCHEMA,
    SYSTEM_INSTRUCTION,
    URL_RESPONSE_SCHEMA,
    URL_SYSTEM_INSTRUCTION,
    build_url_prompt,
    build_user_prompt,
)

logger = logging.getLogger("beware.gemini")

GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models"
# Tried in order if a model name is not available (HTTP 404) for this API key.
FALLBACK_MODELS = ["gemini-flash-latest", "gemini-flash-lite-latest"]


class GeminiError(Exception):
    """Raised for any failure talking to Gemini. `status` is the HTTP code we return."""

    def __init__(self, message: str, status: int = 502):
        super().__init__(message)
        self.message = message
        self.status = status


def _models_to_try() -> List[str]:
    configured = os.getenv("GEMINI_MODEL", "").strip()
    models = [configured] if configured else []
    for m in FALLBACK_MODELS:
        if m not in models:
            models.append(m)
    return models


def _extract_json(payload: Dict[str, Any]) -> Dict[str, Any]:
    candidates = payload.get("candidates") or []
    if not candidates:
        block = (payload.get("promptFeedback") or {}).get("blockReason")
        raise GeminiError(
            f"The AI could not analyse this message{f' ({block})' if block else ''}. Please try again.",
            502,
        )
    parts = (candidates[0].get("content") or {}).get("parts") or []
    text = "".join(p.get("text", "") for p in parts if not p.get("thought")).strip()
    if not text:
        raise GeminiError("The AI returned an empty answer. Please try again.", 502)
    # Strip accidental markdown fences.
    if text.startswith("```"):
        text = text.strip("`")
        if text.lower().startswith("json"):
            text = text[4:]
    try:
        data = json.loads(text)
    except json.JSONDecodeError as exc:
        raise GeminiError("The AI returned an answer we could not read. Please try again.", 502) from exc
    if not isinstance(data, dict):
        raise GeminiError("The AI returned an unexpected answer. Please try again.", 502)
    return data


async def analyze_with_gemini(text: str, mode: str, source: str = "message") -> Dict[str, Any]:
    """Full scam + manipulation analysis of a message or call transcript."""
    return await generate_json(SYSTEM_INSTRUCTION, build_user_prompt(text, mode, source), RESPONSE_SCHEMA)


async def explain_url_with_gemini(url_report: Dict[str, Any], mode: str) -> Dict[str, Any]:
    """Plain-English explanation of rule-based link findings. The link itself is never visited."""
    return await generate_json(URL_SYSTEM_INSTRUCTION, build_url_prompt(url_report, mode), URL_RESPONSE_SCHEMA)


async def generate_json(system_instruction: str, user_prompt: str, schema: Dict[str, Any]) -> Dict[str, Any]:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise GeminiError(
            "The scam checker is not set up yet: the server is missing its Gemini API key.", 503
        )

    body = {
        "systemInstruction": {"parts": [{"text": system_instruction}]},
        "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
        "generationConfig": {
            "responseMimeType": "application/json",
            "responseSchema": schema,
        },
    }
    timeout = float(os.getenv("GEMINI_TIMEOUT_SECONDS", "40"))
    headers = {"x-goog-api-key": api_key, "Content-Type": "application/json"}

    last_error: GeminiError | None = None
    async with httpx.AsyncClient(timeout=timeout) as client:
        for model in _models_to_try():
            url = f"{GEMINI_BASE_URL}/{model}:generateContent"
            # Overload / timeout / network trouble -> move straight on to the next model.
            # An unreadable answer gets one retry on the same model.
            for attempt in range(2):
                try:
                    resp = await client.post(url, headers=headers, json=body)
                except httpx.TimeoutException:
                    last_error = GeminiError("The AI took too long to answer. Please try again.", 504)
                    logger.warning("Gemini timeout (model=%s), trying next model", model)
                    break
                except httpx.HTTPError as exc:
                    last_error = GeminiError(
                        "We could not reach the AI service. Please check your connection and try again.",
                        502,
                    )
                    logger.warning("Gemini network error (model=%s): %s", model, type(exc).__name__)
                    break

                if resp.status_code == 404:
                    logger.info("Gemini model %s not available, trying next", model)
                    last_error = GeminiError("The configured AI model is not available.", 502)
                    break
                if resp.status_code in (401, 403):
                    raise GeminiError(
                        "The scam checker's AI key was rejected. The site owner needs to check it.", 503
                    )
                if resp.status_code == 400:
                    # Never log the request body (it contains the user's message).
                    logger.error("Gemini 400 response: %s", resp.text[:300])
                    raise GeminiError("The AI could not process this request.", 502)
                if resp.status_code == 429:
                    raise GeminiError(
                        "The scam checker is very busy right now. Please wait a minute and try again.", 429
                    )
                if resp.status_code >= 500:
                    last_error = GeminiError(
                        "The AI service is very busy right now. Please try again in a moment.", 503
                    )
                    logger.warning("Gemini %d (model=%s), trying next model", resp.status_code, model)
                    break

                try:
                    data = _extract_json(resp.json())
                    logger.info("Gemini analysis ok (model=%s)", model)
                    return data
                except (GeminiError, ValueError) as exc:
                    last_error = exc if isinstance(exc, GeminiError) else GeminiError(
                        "The AI returned an answer we could not read. Please try again.", 502
                    )
                    logger.warning("Unreadable Gemini response (model=%s attempt=%d)", model, attempt + 1)
                    continue

    raise last_error or GeminiError("The AI service is unavailable. Please try again.", 502)
