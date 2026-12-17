"""Regex helpers for the small pieces of a resume: dates, emails, phones, links, grades."""

import re
from urllib.parse import urlparse

# ---------- dates ----------

MONTH = (
    r"(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|"
    r"Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?"
)
YEAR = r"(?:19[5-9]\d|20[0-4]\d)"
SINGLE_DATE = rf"(?:{MONTH}\s*,?\s*'?{YEAR}|\d{{1,2}}/{YEAR}|{YEAR})"
PRESENT = r"(?:Present|Current|Now|Ongoing|Till\s+Date|Today)"
DATE_RANGE = rf"{SINGLE_DATE}\s*(?:-|–|—|to|till|until)\s*(?:{SINGLE_DATE}|{PRESENT})"

DURATION_RE = re.compile(
    rf"\(?(?:Expected:?\s*)?(?:{DATE_RANGE}|{SINGLE_DATE})\)?",
    re.IGNORECASE,
)


def find_duration(text: str) -> tuple[str | None, str]:
    """Pull the first date or date range out of `text`.

    Returns (duration, text with the duration removed). The duration is kept
    exactly as written in the resume, we don't reformat it.
    """
    match = DURATION_RE.search(text)
    if not match:
        return None, text
    duration = match.group(0).strip(" ()")
    rest = text[: match.start()] + " " + text[match.end():]
    return duration, tidy(rest)


def has_date(text: str) -> bool:
    return DURATION_RE.search(text) is not None


# ---------- contact details ----------

EMAIL_RE = re.compile(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+")
PHONE_RE = re.compile(r"[+(]?\d[\d\s().-]{8,16}\d")

KNOWN_SITES = {
    "linkedin.com": "LinkedIn",
    "github.com": "GitHub",
    "gitlab.com": "GitLab",
    "leetcode.com": "LeetCode",
    "kaggle.com": "Kaggle",
    "medium.com": "Medium",
    "behance.net": "Behance",
    "dribbble.com": "Dribbble",
    "codeforces.com": "Codeforces",
    "codechef.com": "CodeChef",
    "hackerrank.com": "HackerRank",
    "twitter.com": "Twitter",
    "x.com": "X",
    "stackoverflow.com": "Stack Overflow",
}

URL_RE = re.compile(
    r"(?:https?://|www\.)[^\s|,;()<>\"]+"
    r"|(?:" + "|".join(re.escape(site) for site in KNOWN_SITES) + r")/[^\s|,;()<>\"]+",
    re.IGNORECASE,
)
# Things like "janedoe.dev" with no http:// in front. Only used on the header,
# because in the body it would also match things like "Node.js".
BARE_DOMAIN_RE = re.compile(
    r"\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:dev|io|me|com|in|app|tech|site|net|org|xyz)(?:/[^\s|,;]*)?\b"
)


def find_email(text: str) -> str | None:
    match = EMAIL_RE.search(text)
    return match.group(0).rstrip(".") if match else None


def find_phone(text: str) -> str | None:
    for match in PHONE_RE.finditer(text):
        candidate = match.group(0).strip()
        digits = re.sub(r"\D", "", candidate)
        if 10 <= len(digits) <= 13:
            return candidate
    return None


def find_urls(text: str) -> list[str]:
    text = EMAIL_RE.sub(" ", text)  # so "gmail.com" in an email isn't treated as a link
    return [normalize_url(u) for u in URL_RE.findall(text)]


def find_bare_domains(text: str) -> list[str]:
    text = EMAIL_RE.sub(" ", text)
    return [normalize_url(u) for u in BARE_DOMAIN_RE.findall(text)]


def normalize_url(url: str) -> str:
    url = url.strip().rstrip(".,;:)")
    if url.lower().startswith("mailto:") or url.lower().startswith("tel:"):
        return url
    if not re.match(r"https?://", url, re.IGNORECASE):
        url = "https://" + url
    return url


def site_of(url: str) -> str:
    host = urlparse(url).netloc.lower()
    return host[4:] if host.startswith("www.") else host


def link_label(url: str) -> str:
    host = site_of(url)
    for site, label in KNOWN_SITES.items():
        if host == site or host.endswith("." + site):
            return label
    return "Website"


def is_profile_link(url: str) -> bool:
    """True for links to a person's profile, e.g. github.com/jane but not github.com/jane/repo."""
    host = site_of(url)
    if host not in KNOWN_SITES:
        return False
    path_parts = [p for p in urlparse(url).path.split("/") if p]
    if host == "linkedin.com":
        return True
    return len(path_parts) == 1


# ---------- education ----------

GRADE_RE = re.compile(
    r"(?:CGPA|GPA|CPI|SGPA|Percentage|Grade|Score|Aggregate)\s*[:\-]?\s*\d+(?:\.\d+)?\s*(?:/\s*\d+(?:\.\d+)?)?\s*%?"
    r"|\d+(?:\.\d+)?\s*(?:/\s*\d+(?:\.\d+)?)?\s*(?:CGPA|GPA|CPI)"
    r"|\b\d{2}(?:\.\d+)?\s*%",
    re.IGNORECASE,
)


def find_grade(text: str) -> tuple[str | None, str]:
    match = GRADE_RE.search(text)
    if not match:
        return None, text
    rest = text[: match.start()] + " " + text[match.end():]
    return match.group(0).strip(), tidy(rest)


# ---------- general text helpers ----------

PART_SEPARATOR_RE = re.compile(r"\s*(?:\||•|·|•)\s*")


def split_parts(text: str) -> list[str]:
    """Split "Acme Corp | Remote | Jan 2022" style lines into their parts."""
    return [p for p in (tidy(x) for x in PART_SEPARATOR_RE.split(text)) if p]


def tidy(text: str) -> str:
    """Collapse whitespace and trim leftover separators from the ends."""
    text = " ".join(text.split())
    text = re.sub(r"(\s*\|\s*)+", " | ", text)
    return text.strip(" |,;:-–—·•")
