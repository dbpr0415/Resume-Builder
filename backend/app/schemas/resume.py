import re
from uuid import UUID
from datetime import datetime
from pydantic import BaseModel, field_validator


def _optional_url(v: str) -> str:
    if not v or not v.strip():
        return ""
    s = v.strip()
    if not re.match(r"^https?://", s):
        s = "https://" + s
    if not re.match(r"^https?://[^\s]+$", s):
        raise ValueError("Enter a valid URL")
    return s


def _email_format(v: str) -> str:
    if not v or not v.strip():
        return ""
    s = v.strip()
    if "@" not in s or "." not in s.split("@")[-1]:
        raise ValueError("Enter a valid email (e.g. name@gmail.com)")
    return s


def _phone_numbers_only(v: str) -> str:
    if not v or not v.strip():
        return ""
    s = v.strip()
    if not re.match(r"^[\d+\s\-()]*$", s):
        raise ValueError("Phone can only contain numbers, +, spaces, or hyphens")
    return s


def _full_name_letters(v: str) -> str:
    if not v or not v.strip():
        return ""
    s = v.strip()
    if re.search(r"\d", s):
        raise ValueError("Name can only contain letters, spaces, hyphens, and apostrophes")
    return s


def _location_pattern(v: str) -> str:
    if not v or not v.strip():
        return ""
    s = v.strip()
    if not re.match(r"^[a-zA-Z0-9\s,\-.]*$", s):
        raise ValueError("Location can only contain letters, numbers, spaces, commas, hyphens, and periods")
    return s


# Content structure for resume
class PersonalInfo(BaseModel):
    full_name: str = ""
    email: str = ""
    phone: str = ""
    location: str = ""
    linkedin: str = ""
    website: str = ""
    github: str = ""

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str) -> str:
        return _email_format(v)

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        return _phone_numbers_only(v)

    @field_validator("full_name")
    @classmethod
    def validate_full_name(cls, v: str) -> str:
        return _full_name_letters(v)

    @field_validator("location")
    @classmethod
    def validate_location(cls, v: str) -> str:
        return _location_pattern(v)

    @field_validator("linkedin", "website", "github")
    @classmethod
    def validate_url(cls, v: str) -> str:
        return _optional_url(v) if v else ""


class WorkExperienceItem(BaseModel):
    company: str = ""
    role: str = ""
    location: str = ""
    start_date: str = ""
    end_date: str = ""
    current: bool = False
    description: str = ""


class EducationItem(BaseModel):
    institution: str = ""
    degree: str = ""
    field: str = ""
    start_date: str = ""
    end_date: str = ""
    description: str = ""


class ProjectItem(BaseModel):
    name: str = ""
    description: str = ""
    url: str = ""


class ResumeContent(BaseModel):
    personal_info: PersonalInfo = PersonalInfo()
    summary: str = ""
    work_experience: list[WorkExperienceItem] = []
    education: list[EducationItem] = []
    skills: list[str] = []
    certifications: list[str] = []
    projects: list[ProjectItem] = []


def default_content() -> dict:
    return ResumeContent().model_dump()


# API schemas
class ResumeCreate(BaseModel):
    template_id: UUID
    title: str = "Untitled Resume"
    content: dict | None = None


class ResumeUpdate(BaseModel):
    title: str | None = None
    content: dict | None = None


class ResumeResponse(BaseModel):
    id: UUID
    user_id: UUID
    template_id: UUID
    title: str
    content: dict
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
