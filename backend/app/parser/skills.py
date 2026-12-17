"""Skills come in a few shapes:

    Languages: Python, Java, C++          -> category + items
    Languages | Python, Java              -> same, when the label sits in its own column
    Frameworks                            -> category on its own line ...
    React, Django, FastAPI                -> ... items on the next one
    Python, Git, Docker, Linux            -> items with no category
"""

import re

from app.parser.entries import strip_bullet
from app.parser.pdf_reader import Line
from app.schemas import SkillGroup

CATEGORY_RE = re.compile(r"^([A-Za-z][A-Za-z0-9 &/+.()-]{1,40}?)\s*:\s*(.+)$")
SPLIT_RE = re.compile(r"\s*[,;|•·]\s*")


def split_skills(text: str) -> list[str]:
    items = []
    for raw in SPLIT_RE.split(text):
        item = re.sub(r"^and\s+", "", raw).strip(" .")
        if item.lower() in ("", "etc"):
            continue
        if len(item) <= 40:
            items.append(item)
    return items


def is_label(text: str) -> bool:
    """A short line with no commas, like "Frameworks", that labels the next line."""
    return len(text.split()) <= 3 and not SPLIT_RE.search(text)


def join_wrapped_lines(lines: list[Line]) -> list[str]:
    texts: list[str] = []
    for line in lines:
        _, text = strip_bullet(line.text)
        if not text:
            continue
        # A line that ends with a comma carries on onto the next line.
        if texts and texts[-1].endswith(","):
            texts[-1] += " " + text
        else:
            texts.append(text)
    return texts


def parse_skills(lines: list[Line]) -> list[SkillGroup]:
    groups: dict[str | None, list[str]] = {}
    texts = join_wrapped_lines(lines)

    pending_label: str | None = None
    for i, text in enumerate(texts):
        category: str | None = None
        items_text = text

        match = CATEGORY_RE.match(text)
        parts = [p.strip() for p in text.split("|", 1)]
        if match:
            category, items_text = match.group(1).strip(), match.group(2)
        elif len(parts) == 2 and is_label(parts[0]) and parts[1]:
            category, items_text = parts
        elif is_label(text) and i + 1 < len(texts) and SPLIT_RE.search(texts[i + 1]):
            pending_label = text.rstrip(":")
            continue
        elif pending_label:
            category = pending_label
        pending_label = None

        items = split_skills(items_text)
        if items:
            bucket = groups.setdefault(category, [])
            bucket += [item for item in items if item not in bucket]

    return [SkillGroup(category=cat, items=items) for cat, items in groups.items()]
