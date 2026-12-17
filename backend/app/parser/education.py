import re

from app.parser.entries import Entry, split_entries
from app.parser.fields import find_duration, find_grade, split_parts
from app.parser.pdf_reader import Line
from app.schemas import Education

# Abbreviations are matched case-sensitively so "BE"/"MA" don't match normal words.
DEGREE_RE = re.compile(
    r"\b(?:B\.?\s?Tech|M\.?\s?Tech|B\.?\s?E\.?|M\.?\s?E\.?|B\.?\s?Sc|M\.?\s?Sc|B\.?\s?C\.?\s?A|M\.?\s?C\.?\s?A"
    r"|B\.?\s?Com|M\.?\s?Com|B\.?\s?A\.?|M\.?\s?A\.?|MBA|BBA|Ph\.?\s?D|SSC|HSC|CBSE|ICSE|"
    r"(?i:bachelor|master|diploma|doctor|associate degree|class\s+(?:x|xii|10|12)(?:th)?|(?:10|12)th|"
    r"senior secondary|higher secondary|secondary|intermediate|matriculation|high school))(?![a-z])"
)
INSTITUTION_RE = re.compile(
    r"(?i:\b(?:university|institute|college|school|academy|vidyalaya|polytechnic|campus|faculty)\b)"
    r"|\b(?:IIT|IIIT|NIT|BITS|IIM)\b"
)
LOCATION_RE = re.compile(r"^[A-Z][A-Za-z .'-]+,\s*[A-Z][A-Za-z .'-]+$")
SUB_SPLIT_RE = re.compile(r",\s+|\s+[-–—]\s+|\s+at\s+")


def split_degree_and_field(degree: str) -> tuple[str, str | None]:
    """"B.Tech in Computer Science" -> ("B.Tech", "Computer Science")."""
    # Only split on "in". "Class XII (CBSE)" has a board in brackets, not a subject.
    match = re.match(r"^(.+?)\s+in\s+(.+)$", degree)
    if match:
        return match.group(1).strip(), match.group(2).strip()
    return degree, None


def parse_entry(entry: Entry) -> Education:
    edu = Education()
    parts: list[str] = []
    for line in entry.header:
        parts += split_parts(line.text)

    unused: list[str] = []
    for part in parts:
        if edu.duration is None:
            edu.duration, part = find_duration(part)
        if edu.grade is None:
            edu.grade, part = find_grade(part)
        if not part:
            continue

        # "B.Tech in CSE, IIIT Kota" has both on one line, so try splitting it.
        pieces = [part]
        if DEGREE_RE.search(part) and INSTITUTION_RE.search(part):
            pieces = [p for p in SUB_SPLIT_RE.split(part) if p]

        for piece in pieces:
            if edu.degree is None and DEGREE_RE.search(piece):
                edu.degree, edu.field_of_study = split_degree_and_field(piece)
            elif edu.institution is None and INSTITUTION_RE.search(piece):
                edu.institution = piece
            elif LOCATION_RE.match(piece):
                continue  # campus location, not worth showing
            else:
                unused.append(piece)

    # No keyword-matched institution? The first leftover part is our best guess,
    # but only if it's short and doesn't read like a sentence.
    if edu.institution is None and unused and len(unused[0].split()) <= 8 and not unused[0].endswith("."):
        edu.institution = unused.pop(0)

    for bullet in entry.bullets:
        if edu.grade is None:
            grade, rest = find_grade(bullet)
            if grade:
                edu.grade = grade
                if rest:
                    unused.append(rest)
                continue
        unused.append(bullet)

    edu.details = unused
    return edu


def parse_education(lines: list[Line]) -> list[Education]:
    results: list[Education] = []
    for entry in split_entries(lines):
        edu = parse_entry(entry)
        if edu.institution or edu.degree:
            results.append(edu)
        elif results:
            # Stray lines (e.g. "Relevant coursework: ...") belong to the entry above.
            results[-1].details += [d for d in [edu.duration, edu.grade, *edu.details] if d]
    return results
