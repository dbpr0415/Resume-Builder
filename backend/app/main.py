from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.routers import templates, resumes, ai

app = FastAPI(
    title="Resume Builder API",
    description="API for Resume Builder - create, edit, download resumes",
    version="1.0.0",
)

# CORS: localhost + optional CORS_ORIGINS (e.g. https://your-app.vercel.app for production)
_origins = ["http://localhost:3000", "http://127.0.0.1:3000"]
if settings.CORS_ORIGINS:
    _origins.extend(o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip())
app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    """Health check for Render."""
    return {"status": "ok"}


@app.get("/db-check")
def db_check():
    """
    Try to connect to the database and run a simple query.
    Returns the actual error message if connection fails (for debugging).
    """
    try:
        from app.database import SessionLocal
        from sqlalchemy import text
        db = SessionLocal()
        try:
            db.execute(text("SELECT 1"))
            db.execute(text("SELECT id FROM templates LIMIT 1"))
            # Resumes table has FK to auth.users; verify we can read it (required for create resume)
            db.execute(text("SELECT id FROM auth.users LIMIT 1"))
            return {"status": "ok", "message": "Database connected. Templates and auth.users accessible."}
        finally:
            db.close()
    except Exception as e:
        return JSONResponse(
            status_code=503,
            content={
                "status": "error",
                "detail": str(e),
                "hint": "Check DATABASE_URL in backend/.env and that you ran the migration (see GET_DATABASE_URL.md).",
            },
        )


app.include_router(templates.router)
app.include_router(resumes.router)
app.include_router(ai.router)
