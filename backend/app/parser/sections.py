"""Split resume lines into sections based on headings.

Headings vary a lot between resumes ("Experience", "Work History",
"Internships", ...), so we keep a list of aliases for each section we care
about. Headings we recognise but don't use (Hobbies, References, ...) still
start a new section, so their content doesn't leak into the previous one.
"""

import re
import statistics
from dataclasses import dataclass, field

from app.parser.pdf_reader import Line

HEADING_ALIASES: dict[str, list[str]] = {
    "summary": [
        "summary", "profile", "professional summary", "profile summary", "career summary",
        "about", "about me", "objective", "career objective", "professional profile", "overview",
    ],
    "education": [
        "education", "academic background", "academics", "academic details",
        "educational qualifications", "academic qualifications", "education and qualifications",
        "educational background", "qualifications",
    ],
    "experience": [
        "experience", "work experience", "professional experience", "employment",
        "employment history", "work history", "internships", "internship", "internship experience",
        "relevant experience", "experience and internships", "work and internships", "industry experience",
    ],
    "skills": [
        "skills", "technical skills", "core skills", "key skills", "skills and tools", "technologies",
        "tech stack", "technical proficiency", "core competencies", "skill set", "skillset",
        "tools and technologies", "technical expertise", "skills and technologies", "competencies",
    ],
    "projects": [
        "projects", "personal projects", "academic projects", "key projects", "project work",
        "selected projects", "technical projects", "major projects", "side projects", "project experience",
    ],
    "certifications": [
        "certifications", "certificates", "certification", "licenses and certifications",
        "courses and certifications", "certifications and courses", "courses", "online courses",
        "trainings and certifications", "training and certifications",
    ],
    "achievements": [
        "achievements", "awards", "honors", "honours", "accomplishments", "awards and achievements",
        "achievements and awards", "honors and awards", "awards and honors", "key achievements",
        "awards and recognition", "recognition",
    ],
    # Sections we recognise but don't show. They're here so their text doesn't
    # get glued onto whatever section came before them.
    "other": [
        "hobbies", "interests", "hobbies and interests", "languages", "languages known", "references",
        "declaration", "personal details", "personal information", "extracurricular activities",
        "extra curricular activities", "extracurriculars", "activities", "volunteering",
        "volunteer experience", "positions of responsibility", "leadership", "publications",
        "contact", "contact information", "coursework", "relevant coursework",
    ],
}

ALIAS_TO_SECTION = {alias: name for name, aliases in HEADING_ALIASES.items() for alias in aliases}


@dataclass
class Sections:
    header: list[Line] = field(default_factory=list)
    by_name: dict[str, list[Line]] = field(default_factory=dict)

    def get(self, name: str) -> list[Line]:
        return self.by_name.get(name, [])

    @property
    def found(self) -> list[str]:
        return [name for name in self.by_name if name != "other"]


def normalize_heading(text: str) -> str:
    text = text.strip().rstrip(":")
    # "E D U C A T I O N" -> "EDUCATION"
    if re.fullmatch(r"(?:[A-Za-z]\s)+[A-Za-z]", text):
        text = text.replace(" ", "")
    text = text.lower().replace("&", " and ")
    text = re.sub(r"[^a-z ]", " ", text)
    return " ".join(text.split())


@dataclass
class HeadingStyle:
    size: float
    bold: bool
    upper: bool


def is_all_caps(text: str) -> bool:
    letters = re.sub(r"[^A-Za-z]", "", text)
    return bool(letters) and letters.isupper()


def heading_section(line: Line, style: HeadingStyle | None, body_size: float, current: str | None) -> str | None:
    """Return the section name if this line is a heading, otherwise None.

    `style` is how the first recognised heading looked. We use it to spot
    headings that aren't in our alias list: same size, same weight, same case.
    """
    words = line.text.split()
    if not words or len(words) > 6 or len(line.text) > 50 or line.text.endswith((".", ",")):
        return None

    key = normalize_heading(line.text)
    if key in ALIAS_TO_SECTION:
        # "Languages" inside a skills section is usually a skill category
        # (programming languages), not the spoken-languages section.
        if key == "languages" and current == "skills":
            return None
        return ALIAS_TO_SECTION[key]

    if style is None or re.search(r"[\d|,:@]", line.text) or len(words) > 4:
        return None
    same_look = abs(line.size - style.size) <= 0.6 and line.bold == style.bold
    if not same_look:
        return None
    if style.upper:
        return "other" if is_all_caps(line.text) else None
    # Mixed-case headings at body size look just like bold project titles,
    # so only trust them if they're clearly bigger than normal text.
    return "other" if line.size > body_size + 0.5 else None


def split_sections(lines: list[Line]) -> Sections:
    body_size = statistics.median(line.size for line in lines) if lines else 10
    result = Sections()
    current_lines: list[Line] = result.header
    current_name: str | None = None
    style: HeadingStyle | None = None

    for line in lines:
        name = heading_section(line, style, body_size, current_name)
        if name is None:
            current_lines.append(line)
            continue
        if style is None:
            style = HeadingStyle(line.size, line.bold, is_all_caps(line.text))
        # If a resume has the same section twice (e.g. "Experience" and
        # "Internships") the two get merged.
        current_name = name
        current_lines = result.by_name.setdefault(name, [])

    return result
