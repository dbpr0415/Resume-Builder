"""
Resume CRUD. All data is stored in the database only (assignment requirement).
If the database is unavailable, endpoints return 503 with a clear message.
"""

import logging
from datetime import datetime, timezone
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

logger = logging.getLogger(__name__)

from app.database import get_db
from app.models import Resume, Template
from app.schemas.resume import ResumeCreate, ResumeUpdate, ResumeResponse, ResumeContent, default_content
from app.utils.auth import get_current_user_id

router = APIRouter(prefix="/api/resumes", tags=["resumes"])

# Static template IDs (must match seeded IDs in supabase/migrations/001_initial_schema.sql)
STATIC_TEMPLATE_IDS = {
    UUID("11111111-1111-1111-1111-111111111111"),
    UUID("22222222-2222-2222-2222-222222222222"),
    UUID("33333333-3333-3333-3333-333333333333"),
}

DB_UNAVAILABLE_MSG = (
    "Database unavailable. Ensure DATABASE_URL is set in backend/.env and you have run "
    "the migration in Supabase SQL Editor (see GET_DATABASE_URL.md)."
)


def _handle_db_error(exc: Exception) -> None:
    """Raise 503 so the app does not silently use non-DB storage."""
    logger.exception("Database error (returning 503): %s", exc)
    raise HTTPException(status_code=503, detail=DB_UNAVAILABLE_MSG) from exc


def _check_ownership(resume: Resume, user_id: str) -> None:
    if str(resume.user_id) != user_id:
        raise HTTPException(status_code=403, detail="Not authorized to access this resume")


@router.get("", response_model=list[ResumeResponse])
def list_resumes(
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """List current user's resumes from the database."""
    try:
        resumes = (
            db.query(Resume)
            .filter(Resume.user_id == user_id)
            .order_by(Resume.updated_at.desc())
            .all()
        )
        return [ResumeResponse.model_validate(r) for r in resumes]
    except Exception as e:
        _handle_db_error(e)


@router.get("/{resume_id}", response_model=ResumeResponse)
def get_resume(
    resume_id: UUID,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Get resume by ID from the database."""
    try:
        resume = db.query(Resume).filter(Resume.id == resume_id).first()
        if not resume:
            raise HTTPException(status_code=404, detail="Resume not found")
        _check_ownership(resume, user_id)
        return resume
    except HTTPException:
        raise
    except Exception as e:
        _handle_db_error(e)


@router.post("", response_model=ResumeResponse)
def create_resume(
    data: ResumeCreate,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Create new resume. Stored in database only."""
    if data.template_id not in STATIC_TEMPLATE_IDS:
        raise HTTPException(status_code=404, detail="Template not found")

    raw_content = data.content if data.content is not None else default_content()
    content = ResumeContent.model_validate(raw_content).model_dump()

    try:
        # Ensure UUID types for FK columns (Supabase auth returns user_id as string)
        user_id_uuid = UUID(user_id) if isinstance(user_id, str) else user_id
        resume = Resume(
            user_id=user_id_uuid,
            template_id=data.template_id,
            title=data.title or "Untitled Resume",
            content=content,
        )
        db.add(resume)
        db.commit()
        db.refresh(resume)
        return resume
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        _handle_db_error(e)


@router.put("/{resume_id}", response_model=ResumeResponse)
def update_resume(
    resume_id: UUID,
    data: ResumeUpdate,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Update resume in the database."""
    try:
        resume = db.query(Resume).filter(Resume.id == resume_id).first()
        if not resume:
            raise HTTPException(status_code=404, detail="Resume not found")
        _check_ownership(resume, user_id)
        if data.title is not None:
            resume.title = data.title
        if data.content is not None:
            resume.content = ResumeContent.model_validate(data.content).model_dump()
        from sqlalchemy.sql import func
        resume.updated_at = func.now()
        db.commit()
        db.refresh(resume)
        return resume
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        _handle_db_error(e)


@router.delete("/{resume_id}", status_code=204)
def delete_resume(
    resume_id: UUID,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Delete resume from the database."""
    try:
        resume = db.query(Resume).filter(Resume.id == resume_id).first()
        if not resume:
            raise HTTPException(status_code=404, detail="Resume not found")
        _check_ownership(resume, user_id)
        db.delete(resume)
        db.commit()
        return None
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        _handle_db_error(e)


@router.post("/{resume_id}/duplicate", response_model=ResumeResponse)
def duplicate_resume(
    resume_id: UUID,
    user_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Duplicate resume. New copy is stored in the database."""
    try:
        resume = db.query(Resume).filter(Resume.id == resume_id).first()
        if not resume:
            raise HTTPException(status_code=404, detail="Resume not found")
        _check_ownership(resume, user_id)
        new_resume = Resume(
            user_id=user_id,
            template_id=resume.template_id,
            title=f"{resume.title} (Copy)",
            content=resume.content,
        )
        db.add(new_resume)
        db.commit()
        db.refresh(new_resume)
        return new_resume
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        _handle_db_error(e)
