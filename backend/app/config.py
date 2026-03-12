from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings

# Load .env from backend directory so it works regardless of CWD when starting the server
_BACKEND_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    DATABASE_URL: str
    SUPABASE_URL: str
    SUPABASE_SERVICE_KEY: str
    GEMINI_API_KEY: str = ""  # Paste your Claude key here (Anthropic); required for AI features
    GEMINI_MODEL: str = ""   # Optional; default is claude-haiku-4-5-20251001
    CORS_ORIGINS: str = ""   # Optional; comma-separated origins for production (e.g. https://your-app.vercel.app)

    @field_validator("GEMINI_API_KEY", "GEMINI_MODEL", mode="before")
    @classmethod
    def strip_strings(cls, v: str) -> str:
        if isinstance(v, str):
            return v.strip()
        return v

    model_config = {
        "env_file": str(_BACKEND_DIR / ".env"),
        "extra": "ignore",
    }


settings = Settings()
