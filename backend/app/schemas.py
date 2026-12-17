"""Response models. Keep these in sync with frontend/src/types/profile.ts."""

from pydantic import BaseModel


class Link(BaseModel):
    label: str
    url: str


class Education(BaseModel):
    institution: str | None = None
    degree: str | None = None
    field_of_study: str | None = None
    duration: str | None = None
    grade: str | None = None
    details: list[str] = []


class Experience(BaseModel):
    role: str | None = None
    organization: str | None = None
    location: str | None = None
    duration: str | None = None
    highlights: list[str] = []


class Project(BaseModel):
    name: str
    description: str | None = None
    highlights: list[str] = []
    technologies: list[str] = []
    url: str | None = None
    duration: str | None = None


class SkillGroup(BaseModel):
    category: str | None = None
    items: list[str]


class Certification(BaseModel):
    name: str
    issuer: str | None = None
    date: str | None = None
    url: str | None = None


class Profile(BaseModel):
    name: str | None = None
    headline: str | None = None
    summary: str | None = None
    email: str | None = None
    phone: str | None = None
    location: str | None = None
    links: list[Link] = []
    education: list[Education] = []
    experience: list[Experience] = []
    skills: list[SkillGroup] = []
    projects: list[Project] = []
    certifications: list[Certification] = []
    achievements: list[str] = []

    def is_empty(self) -> bool:
        """True when we couldn't pull anything useful out of the resume."""
        has_identity = bool(self.name or self.email or self.phone)
        has_sections = any([
            self.summary, self.education, self.experience, self.skills,
            self.projects, self.certifications, self.achievements,
        ])
        return not (has_identity or has_sections)


class ParseMeta(BaseModel):
    pages: int
    sections_found: list[str]


class ParseResponse(BaseModel):
    success: bool = True
    profile: Profile
    meta: ParseMeta
