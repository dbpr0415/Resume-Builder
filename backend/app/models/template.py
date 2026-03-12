import uuid
from sqlalchemy import Column, String, DateTime
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.sql import func

from app.database import Base


class Template(Base):
    __tablename__ = "templates"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(100), nullable=False)
    slug = Column(String(50), unique=True, nullable=False)
    type = Column(String(20), nullable=False)  # free, paid
    layout_config = Column(JSONB, nullable=False)
    section_order = Column(JSONB, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
