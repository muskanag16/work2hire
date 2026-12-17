"""Name, headline and contact details from the top of the resume."""

import re
from dataclasses import dataclass, field

from app.parser.fields import (
    find_bare_domains, find_email, find_phone, find_urls, is_profile_link,
    link_label, normalize_url, split_parts,
)
from app.parser.pdf_reader import Line
from app.schemas import Link

NAME_RE = re.compile(r"^[A-Za-z][A-Za-z.'\- ]{1,48}$")
LOCATION_RE = re.compile(r"^[A-Z][A-Za-z .'-]+,\s*[A-Z][A-Za-z .'-]+(?:,\s*[A-Z][A-Za-z .'-]+)?$")
PHONE_HINT_RE = re.compile(r"phone|mobile|tel|contact|cell", re.IGNORECASE)


@dataclass
class HeaderInfo:
    name: str | None = None
    headline: str | None = None
    email: str | None = None
    phone: str | None = None
    location: str | None = None
    links: list[Link] = field(default_factory=list)


def looks_like_name(text: str) -> bool:
    words = text.split()
    return 1 < len(words) <= 5 and bool(NAME_RE.match(text))


def is_contact_text(text: str) -> bool:
    return bool(find_email(text) or find_phone(text) or find_urls(text) or find_bare_domains(text))


def pick_name(header: list[Line]) -> tuple[str | None, int]:
    """Return (name, index of the line it came from).

    The name is almost always the biggest text at the top, so we try that
    first and fall back to the first line that looks like a name.
    """
    candidates = header[:6]
    if not candidates:
        return None, -1

    biggest = max(candidates, key=lambda line: line.size)
    ordered = [biggest] + [line for line in candidates if line is not biggest]
    for line in ordered:
        text = split_parts(line.text)[0] if split_parts(line.text) else ""
        if looks_like_name(text):
            if text.isupper():
                text = text.title()
            return text, header.index(line)
    return None, -1


def pick_headline(header: list[Line], name_index: int) -> str | None:
    for line in header[name_index + 1: name_index + 4]:
        text = line.text
        if is_contact_text(text) or LOCATION_RE.match(text):
            continue
        words = text.split()
        # Longer than ~10 words is an intro paragraph, not a headline.
        if 1 <= len(words) <= 10 and len(text) <= 100:
            return text.replace(" | ", " · ")
        return None
    return None


def pick_location(header: list[Line]) -> str | None:
    for line in header:
        for part in split_parts(line.text):
            if not is_contact_text(part) and len(part.split()) <= 6 and LOCATION_RE.match(part):
                return part
    return None


def collect_links(header: list[Line], all_lines: list[Line]) -> list[Link]:
    urls: list[str] = []
    # Anything linked or written in the header is fair game (portfolio sites etc.)
    for line in header:
        urls += [normalize_url(u) for u in line.links]
        urls += find_urls(line.text)
        urls += find_bare_domains(line.text)
    # From the rest of the resume we only take profile links (LinkedIn, GitHub
    # user pages, ...), so project repos don't end up in the contact section.
    for line in all_lines:
        for url in [normalize_url(u) for u in line.links] + find_urls(line.text):
            if is_profile_link(url):
                urls.append(url)

    links: list[Link] = []
    seen: set[str] = set()
    for url in urls:
        if url.lower().startswith(("mailto:", "tel:")):
            continue
        key = url.lower().rstrip("/").replace("://www.", "://")
        if key not in seen:
            seen.add(key)
            links.append(Link(label=link_label(url), url=url))
    return links


def parse_header(header: list[Line], all_lines: list[Line]) -> HeaderInfo:
    info = HeaderInfo()
    info.name, name_index = pick_name(header)
    info.headline = pick_headline(header, name_index) if info.name else None
    info.location = pick_location(header)
    info.links = collect_links(header, all_lines)

    all_links = [url for line in all_lines for url in line.links]

    info.email = next((e for line in header + all_lines if (e := find_email(line.text))), None)
    if not info.email:
        mailto = next((u for u in all_links if u.lower().startswith("mailto:")), None)
        info.email = mailto[7:] if mailto else None

    # Search line by line so digits from two different lines never get joined.
    # Outside the header we only look at lines that say "Phone:", "Mobile:" etc.
    hinted = [line for line in all_lines if PHONE_HINT_RE.search(line.text)]
    info.phone = next((p for line in header + hinted if (p := find_phone(line.text))), None)

    return info
