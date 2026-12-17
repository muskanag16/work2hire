"""Split the lines of a section into entries (one job, one project, one degree).

Typical layout we're dealing with:

    Software Engineer Intern            May 2023 – Jul 2023     <- header lines
    Acme Corp, Bangalore                                        <-
    • Built an internal dashboard ...                           <- bullets
      which wrapped onto a second line                          <- continuation
    Backend Developer                   Jan 2022 – Apr 2022     <- next entry

A new entry starts when:
  * we hit a non-bullet line after the current entry already has bullets, or
  * a dated line shows up and the current entry already has a date, or
  * a bold line shows up after the current entry has non-bold text.
"""

import re
from dataclasses import dataclass, field

from app.parser.fields import has_date
from app.parser.pdf_reader import Line

# Bullet glyphs we've seen in resumes. The - range is where Word's
# Symbol/Wingdings bullets end up after extraction.
BULLET_RE = re.compile(r"^(?:[•●○◦▪■□►▸‣⁃✓✔➢➤→·*❖♦◆]|[-]|[-–—](?=\s))\s*(?:\|\s*)?")


def strip_bullet(text: str) -> tuple[bool, str]:
    match = BULLET_RE.match(text)
    if not match:
        return False, text
    return True, text[match.end():].strip()


@dataclass
class Entry:
    header: list[Line] = field(default_factory=list)  # non-bullet lines, in order
    bullets: list[str] = field(default_factory=list)
    links: list[str] = field(default_factory=list)  # every link found on the entry's lines

    def has_date(self) -> bool:
        return any(has_date(line.text) for line in self.header)


def is_continuation(line: Line, text: str, bullet_x: float) -> bool:
    """Is this non-bullet line the wrapped tail of the previous bullet?"""
    if line.bold or has_date(text):
        return False
    return line.x0 > bullet_x + 3 or text[:1].islower()


def starts_new_entry(entry: Entry, line: Line) -> bool:
    if entry.bullets:
        return True
    if has_date(line.text) and entry.has_date():
        return True
    if line.bold and any(not h.bold for h in entry.header):
        return True
    return False


def split_entries(lines: list[Line]) -> list[Entry]:
    entries: list[Entry] = []
    entry: Entry | None = None
    last_was_bullet = False
    bullet_x = 0.0

    for line in lines:
        is_bullet, text = strip_bullet(line.text)
        if not text:
            continue

        if is_bullet:
            if entry is None:
                entry = Entry()
                entries.append(entry)
            entry.bullets.append(text)
            last_was_bullet = True
            bullet_x = line.x0
        elif entry is not None and last_was_bullet and is_continuation(line, text, bullet_x):
            entry.bullets[-1] += " " + text
        else:
            if entry is None or starts_new_entry(entry, line):
                entry = Entry()
                entries.append(entry)
            entry.header.append(line)
            last_was_bullet = False

        entry.links.extend(line.links)

    return entries


@dataclass
class Item:
    text: str
    links: list[str] = field(default_factory=list)


def split_items(lines: list[Line]) -> list[Item]:
    """For simple list sections (certifications, achievements): one item per bullet or line.

    Wrapped lines (indented, or starting with a lowercase letter) are joined
    back onto the item they belong to.
    """
    items: list[Item] = []
    item_x = 0.0
    for line in lines:
        is_bullet, text = strip_bullet(line.text)
        if not text:
            continue
        wrapped = items and not is_bullet and (text[:1].islower() or line.x0 > item_x + 3)
        if wrapped:
            items[-1].text += " " + text
            items[-1].links.extend(line.links)
        else:
            items.append(Item(text, list(line.links)))
            item_x = line.x0
    return items
