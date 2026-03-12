"""Claude AI service for resume summary, improve text, and suggest skills."""

import json
from anthropic import Anthropic
from app.config import settings

# Current model (older 20241022 IDs are retired). Override with GEMINI_MODEL in .env if needed.
DEFAULT_MODEL = "claude-haiku-4-5-20251001"

_MAX_BULLETS = 15
_MAX_BULLET_CHARS = 200
_MAX_IMPROVE_CHARS = 2000
_MAX_CURRENT_SKILLS = 30
_MAX_OUTPUT_TOKENS = 512


def _get_client():
    key = (settings.GEMINI_API_KEY or "").strip()
    if not key:
        raise ValueError("GEMINI_API_KEY is not configured. Add your Claude key to backend/.env (console.anthropic.com).")
    return Anthropic(api_key=key)


def _model_id() -> str:
    return (settings.GEMINI_MODEL or "").strip() or DEFAULT_MODEL


def _complete(prompt: str) -> str:
    client = _get_client()
    response = client.messages.create(
        model=_model_id(),
        max_tokens=_MAX_OUTPUT_TOKENS,
        messages=[{"role": "user", "content": prompt}],
    )
    if not response.content or not hasattr(response.content[0], "text"):
        return ""
    return (response.content[0].text or "").strip()


def generate_summary(role: str | None = None, experience_bullets: list[str] | None = None) -> str:
    """Generate a professional summary from role and/or experience bullets."""
    role = (role or "Professional")[:200]
    bullets = (experience_bullets or [])[:_MAX_BULLETS]
    bullets = [str(b)[:_MAX_BULLET_CHARS].strip() for b in bullets if str(b).strip()]
    bullets_text = "\n".join(f"- {b}" for b in bullets) if bullets else "No experience listed yet."
    prompt = f"""You are a senior technical recruiter and hiring manager. Write a resume summary that would impress a senior engineer or staff-level interviewer. Focus on impact, scale, ownership, and leadership—not generic duties. Use concise, confident language (2–3 sentences, third person). No fluff or clichés.
Target role: {role}
Experience bullets (use these to infer impact and scope):
{bullets_text}

Return only the summary text, no labels, titles, or quotes."""
    return _complete(prompt)


def improve_text(text: str, context: str | None = None) -> str:
    """Improve the given text for resume use: clearer, more professional, concise."""
    text = (text or "").strip()
    if not text:
        return text
    text = text[:_MAX_IMPROVE_CHARS]
    context_line = f"Context: {context}\n\n" if context else ""
    prompt = f"""You are a senior technical recruiter. Rewrite this resume text so it would impress a senior or staff-level hiring manager. Use strong action verbs, quantify impact where possible (scale, %, time), and remove vague or generic phrasing. Keep the same length or shorter. Do not invent facts.
{context_line}Text to improve:
{text}

Return only the improved text, nothing else."""
    result = _complete(prompt)
    return result or text


def suggest_skills(role: str | None = None, current_skills: list[str] | None = None) -> list[str]:
    """Suggest 5-10 relevant skills for the given role, excluding ones already listed."""
    role = (role or "Professional")[:200]
    current = ((current_skills or [])[: _MAX_CURRENT_SKILLS]) if current_skills else []
    current_text = ", ".join(str(s)[:80] for s in current) if current else "None"
    prompt = f"""You are a senior technical recruiter. Suggest 5–10 skills that would strengthen this candidate's resume for senior/staff-level roles: mix of technical depth (e.g. system design, performance) and leadership (e.g. mentoring, cross-team). Return only a JSON array of skill strings, e.g. ["Skill A", "Skill B"]. No duplicates of what they already have.
Target role: {role}
Skills they already have (do not duplicate): {current_text}"""
    raw = _complete(prompt).strip()
    if "```" in raw:
        raw = raw.split("```")[1].replace("json", "").strip()
    try:
        arr = json.loads(raw)
        return [str(s).strip() for s in arr if s][:12]
    except json.JSONDecodeError:
        return [s.strip().strip('"') for s in raw.replace("[", "").replace("]", "").split(",") if s.strip()][:12]
