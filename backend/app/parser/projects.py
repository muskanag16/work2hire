import re

from app.parser.entries import Entry, split_entries
from app.parser.fields import find_duration, find_urls, split_parts
from app.parser.pdf_reader import Line
from app.schemas import Project

# "Tech Stack: React, Node.js" / "Built with: ..." / "Technologies used - ..."
TECH_LINE_RE = re.compile(
    r"^(?:tech(?:nolog(?:y|ies))?(?:\s+stack)?(?:\s+used)?|stack|tools(?:\s+used)?|built\s+(?:with|using)|skills\s+used)"
    r"\s*[:\-–]\s*(.+)$",
    re.IGNORECASE,
)
# Link labels that are only there to be clicked, not part of the project name.
LINK_WORDS_RE = re.compile(
    r"^(?:github|code|source|repo|repository|link|live|demo|live demo|website|view|deployed)$", re.IGNORECASE
)
NAME_DESC_SPLIT_RE = re.compile(r"\s+[-–—:]\s+")


def split_list(text: str) -> list[str]:
    items = re.split(r"\s*[,;|•]\s*", text)
    items = [re.sub(r"^and\s+", "", i).strip(" .") for i in items]
    return [i for i in items if 0 < len(i) <= 40]


def looks_like_tech_list(text: str) -> bool:
    items = split_list(text)
    return "," in text and len(items) >= 2 and all(len(i.split()) <= 3 for i in items)


def parse_entry(entry: Entry) -> Project | None:
    if not entry.header:
        return None

    first, *rest = entry.header
    parts = split_parts(first.text)
    if not parts:
        return None

    name = parts[0]
    duration, name = find_duration(name)
    project = Project(name=name or parts[0], duration=duration)

    # "Expense Tracker (React, Firebase)"
    paren = re.match(r"^(.+?)\s*\((.+)\)$", project.name)
    if paren and looks_like_tech_list(paren.group(2)):
        project.name = paren.group(1)
        project.technologies += split_list(paren.group(2))

    # "Expense Tracker – A web app that tracks spending"
    pieces = NAME_DESC_SPLIT_RE.split(project.name, maxsplit=1)
    if len(pieces) == 2 and len(pieces[1].split()) >= 3:
        project.name, project.description = pieces[0], pieces[1]

    for part in parts[1:]:
        if project.duration is None:
            project.duration, part = find_duration(part)
        tech = TECH_LINE_RE.match(part)
        if tech:
            project.technologies += split_list(tech.group(1))
        elif looks_like_tech_list(part):
            project.technologies += split_list(part)
        elif part and not LINK_WORDS_RE.match(part) and not find_urls(part) and project.description is None:
            project.description = part

    description_lines = []
    for line in rest:
        tech = TECH_LINE_RE.match(line.text)
        if tech:
            project.technologies += split_list(tech.group(1))
        elif not LINK_WORDS_RE.match(line.text) and not find_urls(line.text):
            description_lines.append(line.text)
    if description_lines:
        joined = " ".join(description_lines)
        project.description = f"{project.description}. {joined}" if project.description else joined

    for bullet in entry.bullets:
        tech = TECH_LINE_RE.match(bullet)
        if tech:
            project.technologies += split_list(tech.group(1))
        else:
            project.highlights.append(bullet)

    urls = [u for u in entry.links if u.lower().startswith("http")]
    urls += find_urls(" ".join([line.text for line in entry.header] + entry.bullets))
    project.url = urls[0] if urls else None

    project.technologies = list(dict.fromkeys(project.technologies))  # dedupe, keep order
    return project


def parse_projects(lines: list[Line]) -> list[Project]:
    projects = [parse_entry(entry) for entry in split_entries(lines)]
    return [p for p in projects if p is not None and p.name]
