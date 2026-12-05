"""Beware - FastAPI backend for AI-powered scam and manipulation detection."""

import logging
import os
import re
from pathlib import Path
from typing import Any, Dict, List

from dotenv import load_dotenv
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .gemini_client import GeminiError, analyze_with_gemini, explain_url_with_gemini
from .schemas import (
    MAX_MESSAGE_CHARS,
    TECHNIQUES,
    AnalyzeRequest,
    AnalyzeResponse,
    ManipulationTactic,
    SenderAnalysis,
    UrlAnalysisResponse,
    UrlCheck,
    UrlRequest,
)
from .url_check import check_url, find_urls

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO"), format="%(levelname)s %(name)s: %(message)s")
logger = logging.getLogger("beware")

app = FastAPI(title="Beware API", version="1.0.0", docs_url="/docs", redoc_url=None)

# Frontend origins allowed to call this API, e.g. "https://beware-web.vercel.app" (comma-separated).
# Trailing slashes are removed because browsers send the Origin header without one.
origins = [
    o.strip().rstrip("/")
    for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:4173").split(",")
    if o.strip()
]
if os.getenv("VERCEL") and all("localhost" in o for o in origins):
    logger.warning("ALLOWED_ORIGINS is not set for production: the frontend will be blocked by CORS.")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=os.getenv("ALLOWED_ORIGIN_REGEX") or None,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)

DISCLAIMER = (
    "Beware looks for common warning signs. It cannot guarantee whether a message is genuine or a scam. "
    "If in doubt, contact the organisation using its official contact details."
)

LEVEL_BANDS = {"Low": (0, 24), "Medium": (25, 49), "High": (50, 74), "Critical": (75, 100)}
REASSURANCE = "It's always okay to pause and verify."


@app.exception_handler(RequestValidationError)
async def validation_handler(_: Request, exc: RequestValidationError) -> JSONResponse:
    message = "Please check your message and try again."
    for err in exc.errors():
        msg = str(err.get("msg", ""))
        if msg.startswith("Value error, "):
            message = msg.removeprefix("Value error, ")
            break
        if err.get("loc", [None])[-1] == "mode":
            message = "Mode must be 'simple' or 'detailed'."
            break
    return JSONResponse(status_code=422, content={"detail": message})


@app.get("/")
async def root() -> Dict[str, str]:
    return {"name": "Beware API", "status": "ok", "docs": "/docs"}


@app.get("/api/health")
async def health() -> Dict[str, Any]:
    # Safe to expose: reports only whether settings exist, never their values.
    return {
        "status": "ok",
        "ai_configured": bool(os.getenv("GEMINI_API_KEY", "").strip()),
        "allowed_origins": origins,
    }


def _clean_str(value: Any, limit: int = 2000) -> str:
    if not isinstance(value, str):
        return ""
    return value.strip()[:limit]


def _clean_list(value: Any, max_items: int = 8, limit: int = 400) -> List[str]:
    if not isinstance(value, list):
        return []
    out = []
    for item in value:
        s = _clean_str(item, limit)
        if s and s not in out:
            out.append(s)
    return out[:max_items]


INTENSITIES = ("none", "mild", "moderate", "strong")
URL_DISCLAIMER = (
    "Beware did not open this link. It only checked the text of the address. "
    "A link with no warning signs can still be unsafe, so only use websites you reach yourself."
)


def _squash(text: str) -> str:
    """Lower-case, unify quotes/dashes and collapse whitespace for quote matching."""
    text = text.lower().translate(str.maketrans({"‘": "'", "’": "'", "“": '"', "”": '"', "–": "-", "—": "-"}))
    return re.sub(r"\s+", " ", text).strip(" .,!?\"'")


def _safe_link_checks(text: str) -> List[UrlCheck]:
    checks: List[UrlCheck] = []
    for u in find_urls(text):
        try:
            checks.append(UrlCheck(**check_url(u)))
        except ValueError:
            continue
    return checks


def _normalise(raw: Dict[str, Any], mode: str, text: str = "", source: str = "message") -> AnalyzeResponse:
    """Validate and repair Gemini's JSON so the frontend can always trust the shape."""
    noun = "call" if source == "call" else "message"
    squashed_text = _squash(text)
    # --- techniques: always all six, in order, evidence required for "detected" ---
    by_name: Dict[str, Dict[str, Any]] = {}
    for item in raw.get("detected_manipulation_tactics") or []:
        if isinstance(item, dict):
            name = _clean_str(item.get("technique"))
            match = next((t for t in TECHNIQUES if t.lower() == name.lower()), None)
            if match and match not in by_name:
                by_name[match] = item

    tactics: List[ManipulationTactic] = []
    for name in TECHNIQUES:
        item = by_name.get(name, {})
        evidence = _clean_str(item.get("evidence"), 300)
        detected = bool(item.get("detected")) and bool(evidence)
        explanation = _clean_str(item.get("explanation"), 500)
        counter_tip = _clean_str(item.get("counter_tip"), 300)
        intensity = item.get("intensity") if item.get("intensity") in INTENSITIES else "none"
        if detected:
            if intensity == "none":
                intensity = "moderate"
        else:
            evidence, counter_tip, intensity = "", "", "none"
            if not explanation or bool(item.get("detected")):
                explanation = f"We did not find clear signs of {name.lower()} in this {noun}."
        in_text = bool(evidence) and bool(squashed_text) and _squash(evidence) in squashed_text
        tactics.append(
            ManipulationTactic(
                technique=name,
                detected=detected,
                intensity=intensity,
                evidence=evidence,
                evidence_in_text=in_text,
                explanation=explanation,
                counter_tip=counter_tip,
            )
        )

    # --- risk level / score consistency ---
    level = raw.get("risk_level")
    if level not in LEVEL_BANDS:
        level = "Medium"
    try:
        score = int(raw.get("risk_score", 0))
    except (TypeError, ValueError):
        score = LEVEL_BANDS[level][0]
    low, high = LEVEL_BANDS[level]
    score = max(low, min(high, score))

    # A "Low" verdict with several evidenced tactics is inconsistent - nudge it up honestly.
    detected_count = sum(t.detected for t in tactics)
    if level == "Low" and detected_count >= 3:
        level, score = "Medium", max(score, 35)

    evidence = _clean_list(raw.get("evidence"))
    if not evidence:
        evidence = [t.evidence for t in tactics if t.detected]

    recs = _clean_list(raw.get("safety_recommendations"), max_items=6, limit=250)
    if not recs:
        recs = [
            "Do not share OTPs, passwords or banking details with anyone.",
            "Do not click links in unexpected messages.",
            "Contact the organisation using its official phone number or website.",
            "Ask someone you trust if you are unsure.",
        ]

    sender_raw = raw.get("sender_analysis") if isinstance(raw.get("sender_analysis"), dict) else {}
    sender = SenderAnalysis(
        claimed_identity=_clean_str(sender_raw.get("claimed_identity"), 150),
        what_they_want=_clean_str(sender_raw.get("what_they_want"), 300),
        impersonation_signs=_clean_list(sender_raw.get("impersonation_signs"), 5, 250),
        threats=_clean_list(sender_raw.get("threats"), 5, 250),
        pressure_tactics=_clean_list(sender_raw.get("pressure_tactics"), 5, 250),
    )

    short_warning = _clean_str(raw.get("short_warning"), 200) or (
        f"This {noun} shows warning signs." if level != "Low" else "We did not find common warning signs."
    )
    simple = _clean_str(raw.get("simple_explanation"), 800) or short_warning
    detailed = _clean_str(raw.get("detailed_explanation"), 3000) or simple
    summary = _clean_str(raw.get("manipulation_summary"), 500) or (
        "We did not find manipulation tricks." if detected_count == 0 else simple
    )
    voice = _clean_str(raw.get("voice_warning_script"), 2000)
    if not voice:
        voice = f"Hello! {short_warning} {simple} {REASSURANCE}"
    # Remove symbols that sound odd when spoken.
    voice = re.sub(r"[*#_`>\[\]]", "", voice)

    return AnalyzeResponse(
        risk_level=level,
        risk_score=score,
        risk_reason=_clean_str(raw.get("risk_reason"), 600) or simple,
        short_warning=short_warning,
        simple_explanation=simple,
        detailed_explanation=detailed,
        detected_manipulation_tactics=tactics,
        manipulation_summary=summary,
        sender_analysis=sender,
        link_checks=_safe_link_checks(text),
        evidence=evidence,
        safety_recommendations=recs,
        voice_warning_script=voice,
        disclaimer=DISCLAIMER,
        mode=mode,
        source=source,
    )


@app.post("/api/analyze", response_model=AnalyzeResponse)
async def analyze(req: AnalyzeRequest) -> Any:
    # Privacy: we log only the size of the message, never its contents, and store nothing.
    logger.info("Analyze request: source=%s mode=%s chars=%d", req.source, req.mode, len(req.text))
    try:
        raw = await analyze_with_gemini(req.text, req.mode, req.source)
        result = _normalise(raw, req.mode, req.text, req.source)
    except GeminiError as exc:
        return JSONResponse(status_code=exc.status, content={"detail": exc.message})
    except Exception:  # noqa: BLE001 - never leak internals to the user
        logger.exception("Unexpected error during analysis")
        return JSONResponse(
            status_code=500, content={"detail": "Something went wrong while checking. Please try again."}
        )
    logger.info("Analyze result: level=%s score=%d", result.risk_level, result.risk_score)
    return result


def _fallback_url_text(report: Dict[str, Any]) -> Dict[str, Any]:
    """Plain explanation built from the rule-based findings, used if Gemini is unavailable."""
    flags = report["flags"]
    reg = report["registered_domain"] or "unknown"
    if not flags:
        short = "We did not find obvious warning signs in this link."
        simple = (
            f"The real website name is {reg}. We did not see common tricks in the address, "
            "but that does not prove the website is safe."
        )
    else:
        short = "This link shows warning signs." if report["risk_level"] in ("Low", "Medium") else "This link shows strong warning signs."
        top = "; ".join(f["title"].lower() for f in flags[:3])
        simple = f"The real website name is {reg}. We noticed: {top}. Please do not enter any personal details there."
    recs = [
        "Do not type passwords, OTPs or bank details on this website.",
        "Type the official website address yourself instead of tapping links.",
        "Ask someone you trust if you are unsure.",
    ]
    voice = f"Hello! {short} {simple} {REASSURANCE} You are doing the right thing by checking first."
    return {"short_warning": short, "simple_explanation": simple, "safety_recommendations": recs, "voice_warning_script": voice}


@app.post("/api/analyze-url", response_model=UrlAnalysisResponse)
async def analyze_url(req: UrlRequest) -> Any:
    # The link is never fetched or visited: only the address text is examined.
    try:
        report = check_url(req.url)
    except ValueError as exc:
        return JSONResponse(status_code=422, content={"detail": str(exc)})
    logger.info("URL check: level=%s flags=%d", report["risk_level"], len(report["flags"]))

    ai_explained = True
    try:
        raw = await explain_url_with_gemini(report, req.mode)
        text = {
            "short_warning": _clean_str(raw.get("short_warning"), 200),
            "simple_explanation": _clean_str(raw.get("simple_explanation"), 800),
            "safety_recommendations": _clean_list(raw.get("safety_recommendations"), 5, 250),
            "voice_warning_script": re.sub(r"[*#_`>\[\]]", "", _clean_str(raw.get("voice_warning_script"), 1500)),
        }
        fallback = _fallback_url_text(report)
        for key, value in text.items():
            if not value:
                text[key] = fallback[key]
    except GeminiError as exc:
        # Rule-based results are still useful without the AI explanation.
        logger.warning("URL explanation unavailable: %s", exc.status)
        ai_explained = False
        text = _fallback_url_text(report)

    return UrlAnalysisResponse(**report, **text, ai_explained=ai_explained, disclaimer=URL_DISCLAIMER, mode=req.mode)


@app.get("/api/limits")
async def limits() -> Dict[str, int]:
    return {"max_message_chars": MAX_MESSAGE_CHARS}
