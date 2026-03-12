"""AI endpoints: summary, improve text, suggest skills (Claude).

Each route calls the Claude API exactly once per HTTP request. No retries, loops, or recursive calls.
"""

import logging
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel

from app.config import settings
from app.utils.auth import get_current_user_id_optional
from app.services.claude import generate_summary, improve_text, suggest_skills

router = APIRouter(prefix="/api/ai", tags=["ai"])
logger = logging.getLogger(__name__)


def _check_claude():
    if not (settings.GEMINI_API_KEY or "").strip():
        raise HTTPException(
            status_code=503,
            detail="AI features are not configured. Set GEMINI_API_KEY in backend .env (paste your Claude key).",
        )


def _handle_ai_error(e: Exception):
    raw = str(e)
    msg = raw.lower()
    if "429" in raw or "quota" in msg or "exceeded" in msg or "rate" in msg:
        raise HTTPException(
            status_code=429,
            detail="AI rate limit exceeded. Wait a moment before retrying.",
        ) from e
    raise HTTPException(status_code=502, detail=f"AI request failed: {raw}") from e


class SummaryRequest(BaseModel):
    role: str | None = None
    experience_bullets: list[str] | None = None


class SummaryResponse(BaseModel):
    summary: str


class ImproveRequest(BaseModel):
    text: str
    context: str | None = None


class ImproveResponse(BaseModel):
    improved_text: str


class SuggestSkillsRequest(BaseModel):
    role: str | None = None
    current_skills: list[str] | None = None


class SuggestSkillsResponse(BaseModel):
    skills: list[str]


@router.get("/status")
def ai_status():
    """Check if Claude is configured. No auth required."""
    key = (settings.GEMINI_API_KEY or "").strip()
    model_id = (settings.GEMINI_MODEL or "").strip() or "claude-haiku-4-5-20251001"
    if not key:
        return {"configured": False, "detail": "GEMINI_API_KEY is missing in backend/.env. Paste your Claude key from https://console.anthropic.com"}
    try:
        from app.services.claude import _get_client
        _get_client()
        return {"configured": True, "model": model_id, "detail": "Key loaded. Use Generate with AI to test."}
    except Exception as e:
        return {"configured": True, "model": model_id, "error": str(e), "detail": "Key is set but Claude returned an error. Check the 'error' field."}


@router.post("/summary", response_model=SummaryResponse)
def ai_summary(
    body: SummaryRequest,
    user_id: str | None = Depends(get_current_user_id_optional),
):
    _check_claude()
    logger.info("Claude API called: /api/ai/summary at %s", datetime.now(timezone.utc).isoformat())
    try:
        summary = generate_summary(
            role=body.role,
            experience_bullets=body.experience_bullets or [],
        )
        return SummaryResponse(summary=summary)
    except Exception as e:
        _handle_ai_error(e)


@router.post("/improve", response_model=ImproveResponse)
def ai_improve(
    body: ImproveRequest,
    user_id: str | None = Depends(get_current_user_id_optional),
):
    _check_claude()
    logger.info("Claude API called: /api/ai/improve at %s", datetime.now(timezone.utc).isoformat())
    try:
        improved = improve_text(text=body.text or "", context=body.context)
        return ImproveResponse(improved_text=improved)
    except Exception as e:
        _handle_ai_error(e)


@router.post("/suggest-skills", response_model=SuggestSkillsResponse)
def ai_suggest_skills(
    body: SuggestSkillsRequest,
    user_id: str | None = Depends(get_current_user_id_optional),
):
    _check_claude()
    logger.info("Claude API called: /api/ai/suggest-skills at %s", datetime.now(timezone.utc).isoformat())
    try:
        skills = suggest_skills(
            role=body.role,
            current_skills=body.current_skills or [],
        )
        return SuggestSkillsResponse(skills=skills)
    except Exception as e:
        _handle_ai_error(e)
