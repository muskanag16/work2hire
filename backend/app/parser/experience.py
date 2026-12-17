import re

from app.parser.entries import Entry, split_entries
from app.parser.fields import find_duration, split_parts
from app.parser.pdf_reader import Line
from app.schemas import Experience

ROLE_RE = re.compile(
    r"\b(?:engineer|developer|intern|internship|analyst|manager|designer|lead|consultant|scientist|"
    r"assistant|associate|trainee|researcher|architect|specialist|officer|head|member|coordinator|"
    r"fellow|tutor|teaching|programmer|administrator|executive|founder|co-founder|director|volunteer|"
    r"apprentice|sde|swe|technician|representative|ambassador|mentor|contributor|freelance|freelancer)s?\b",
    re.IGNORECASE,
)
LOCATION_RE = re.compile(
    r"^(?:remote|hybrid|on-?site|work from home|wfh)$|^[A-Z][A-Za-z .'-]+,\s*[A-Z][A-Za-z .'-]+$",
    re.IGNORECASE,
)
# "Software Engineer at Acme", "Acme - Intern", "Intern, Acme"
ROLE_ORG_SPLIT_RE = re.compile(r"\s+at\s+|\s+@\s+|,\s+|\s+[-–—]\s+")


def looks_like_sentence(text: str) -> bool:
    return len(text.split()) > 10 or text.endswith(".")


def parse_entry(entry: Entry) -> Experience:
    exp = Experience()
    titles: list[str] = []  # short header parts: role / company
    sentences: list[str] = []  # longer header text: description

    for line in entry.header:
        if looks_like_sentence(line.text):
            sentences.append(line.text)
            continue
        for part in split_parts(line.text):
            if exp.duration is None:
                exp.duration, part = find_duration(part)
            if not part:
                continue
            if exp.location is None and LOCATION_RE.match(part):
                exp.location = part
            else:
                titles.append(part)

    # One part holding both role and company, like "SDE Intern at Acme Corp".
    if len(titles) == 1:
        pieces = [p for p in ROLE_ORG_SPLIT_RE.split(titles[0]) if p]
        if len(pieces) == 2 and any(ROLE_RE.search(p) for p in pieces):
            titles = pieces

    role_index = next((i for i, part in enumerate(titles) if ROLE_RE.search(part)), None)
    if role_index is not None:
        exp.role = titles.pop(role_index)
    elif len(titles) >= 2:
        # No job-title word anywhere: most resumes put the role first.
        exp.role = titles.pop(0)
    if titles:
        exp.organization = titles.pop(0)
    sentences += titles

    # "Acme Corp, Bengaluru" matched the location pattern, but if we have no
    # company yet it's really "Company, City".
    if exp.organization is None and exp.location and "," in exp.location:
        organization, location = exp.location.split(",", 1)
        exp.organization, exp.location = organization.strip(), location.strip()

    exp.highlights = sentences + entry.bullets
    return exp


def parse_experience(lines: list[Line]) -> list[Experience]:
    results: list[Experience] = []
    for entry in split_entries(lines):
        exp = parse_entry(entry)
        if exp.role or exp.organization:
            results.append(exp)
        elif results:
            results[-1].highlights += exp.highlights
    return results
