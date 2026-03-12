from uuid import UUID
from fastapi import APIRouter, HTTPException

from app.schemas.template import TemplateResponse

router = APIRouter(prefix="/api/templates", tags=["templates"])

# Static list so /api/templates never touches the DB (avoids 500 when DB is misconfigured)
FALLBACK_TEMPLATES: list[TemplateResponse] = [
    TemplateResponse(
        id=UUID("11111111-1111-1111-1111-111111111111"),
        name="Modern",
        slug="modern",
        type="free",
        layout_config={"layout": "single-column", "accent": "left-bar"},
        section_order=["personal_info", "summary", "work_experience", "education", "skills"],
        created_at=None,
    ),
    TemplateResponse(
        id=UUID("22222222-2222-2222-2222-222222222222"),
        name="Classic",
        slug="classic",
        type="free",
        layout_config={"layout": "two-column"},
        section_order=["personal_info", "skills", "summary", "work_experience", "education", "projects", "certifications"],
        created_at=None,
    ),
    TemplateResponse(
        id=UUID("33333333-3333-3333-3333-333333333333"),
        name="Pro",
        slug="pro",
        type="paid",
        layout_config={"layout": "creative", "style": "premium"},
        section_order=["personal_info", "summary", "work_experience", "education", "projects", "certifications", "skills"],
        created_at=None,
    ),
]


@router.get("", response_model=list[TemplateResponse])
def list_templates():
    """List all templates (no auth required). Returns static list so endpoint always works."""
    return FALLBACK_TEMPLATES


@router.get("/{template_id}", response_model=TemplateResponse)
def get_template(template_id: UUID):
    """Get template by ID."""
    for t in FALLBACK_TEMPLATES:
        if t.id == template_id:
            return t
    raise HTTPException(status_code=404, detail="Template not found")
