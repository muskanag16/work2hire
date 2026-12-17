"""Entry point of the parser: PDF lines in, Profile out."""

from app.parser.education import parse_education
from app.parser.entries import strip_bullet
from app.parser.experience import parse_experience
from app.parser.header import parse_header
from app.parser.lists import parse_achievements, parse_certifications
from app.parser.pdf_reader import Line
from app.parser.projects import parse_projects
from app.parser.sections import split_sections
from app.parser.skills import parse_skills
from app.schemas import Profile


def join_paragraph(lines: list[Line]) -> str | None:
    text = " ".join(strip_bullet(line.text)[1] for line in lines).strip()
    return text or None


def parse_resume(lines: list[Line]) -> tuple[Profile, list[str]]:
    """Returns the profile plus the list of section names that were found."""
    sections = split_sections(lines)
    header = parse_header(sections.header, lines)

    summary = join_paragraph(sections.get("summary"))
    if summary is None:
        # Some resumes have an intro paragraph right under the contact details
        # with no "Summary" heading. Long lines in the header are that paragraph.
        long_lines = [line for line in sections.header if len(line.text.split()) >= 12]
        summary = join_paragraph(long_lines)

    profile = Profile(
        name=header.name,
        headline=header.headline,
        summary=summary,
        email=header.email,
        phone=header.phone,
        location=header.location,
        links=header.links,
        education=parse_education(sections.get("education")),
        experience=parse_experience(sections.get("experience")),
        skills=parse_skills(sections.get("skills")),
        projects=parse_projects(sections.get("projects")),
        certifications=parse_certifications(sections.get("certifications")),
        achievements=parse_achievements(sections.get("achievements")),
    )
    return profile, sections.found
