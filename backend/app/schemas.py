"""Request / response models for the Beware API."""

from typing import List, Literal

from pydantic import BaseModel, Field, field_validator

MAX_MESSAGE_CHARS = 5000

RiskLevel = Literal["Low", "Medium", "High", "Critical"]
Mode = Literal["simple", "detailed"]
Source = Literal["message", "call"]
Intensity = Literal["none", "mild", "moderate", "strong"]

TECHNIQUES: List[str] = [
    "Fear",
    "Urgency",
    "Authority",
    "Secrecy",
    "Emotional manipulation",
    "Financial pressure",
]


class AnalyzeRequest(BaseModel):
    text: str = Field(..., description="The message or description the user wants checked.")
    mode: Mode = "simple"
    source: Source = "message"

    @field_validator("text")
    @classmethod
    def validate_text(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Please paste a message or describe what someone said to you.")
        if len(cleaned) < 5:
            raise ValueError("That message is too short to check. Please paste the full message.")
        if len(cleaned) > MAX_MESSAGE_CHARS:
            raise ValueError(
                f"That message is too long. Please paste no more than {MAX_MESSAGE_CHARS} characters."
            )
        return cleaned


class ManipulationTactic(BaseModel):
    technique: str
    detected: bool
    intensity: Intensity = "none"
    evidence: str = ""
    evidence_in_text: bool = False
    explanation: str = ""
    counter_tip: str = ""


class SenderAnalysis(BaseModel):
    claimed_identity: str = ""
    what_they_want: str = ""
    impersonation_signs: List[str] = []
    threats: List[str] = []
    pressure_tactics: List[str] = []


class UrlFlag(BaseModel):
    id: str
    severity: Literal["low", "medium", "high"]
    title: str
    detail: str


class UrlCheck(BaseModel):
    input: str
    url: str
    host: str
    registered_domain: str
    flags: List[UrlFlag]
    risk_score: int
    risk_level: RiskLevel


class UrlRequest(BaseModel):
    url: str
    mode: Mode = "simple"

    @field_validator("url")
    @classmethod
    def validate_url(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Please paste the link you want to check.")
        if len(cleaned) > 2048:
            raise ValueError("That link is too long to check.")
        if " " in cleaned.strip() and "://" not in cleaned:
            raise ValueError("Please paste just one link, without other text.")
        return cleaned


class UrlAnalysisResponse(UrlCheck):
    short_warning: str
    simple_explanation: str
    safety_recommendations: List[str]
    voice_warning_script: str
    ai_explained: bool
    disclaimer: str
    mode: Mode


class AnalyzeResponse(BaseModel):
    risk_level: RiskLevel
    risk_score: int = Field(..., ge=0, le=100)
    risk_reason: str
    short_warning: str
    simple_explanation: str
    detailed_explanation: str
    detected_manipulation_tactics: List[ManipulationTactic]
    manipulation_summary: str
    sender_analysis: SenderAnalysis
    link_checks: List[UrlCheck]
    evidence: List[str]
    safety_recommendations: List[str]
    voice_warning_script: str
    disclaimer: str
    mode: Mode
    source: Source
