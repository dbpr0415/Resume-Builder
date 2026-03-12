from datetime import datetime
from uuid import UUID
from pydantic import BaseModel


class TemplateBase(BaseModel):
    name: str
    slug: str
    type: str
    layout_config: dict
    section_order: list[str]


class TemplateResponse(TemplateBase):
    id: UUID
    created_at: datetime | None = None

    class Config:
        from_attributes = True
