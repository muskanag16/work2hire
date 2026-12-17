"""Certifications and achievements: both are plain lists of one-liners."""

import re

from app.parser.entries import split_items
from app.parser.fields import find_duration, find_urls
from app.parser.pdf_reader import Line
from app.schemas import Certification

# "AWS Cloud Practitioner – Amazon Web Services", "... by Coursera", "... | Udemy"
ISSUER_SPLIT_RE = re.compile(r"\s+[-–—|]\s+|\s+by\s+|,\s+")
ISSUER_PAREN_RE = re.compile(r"^(.+?)\s*\(([^)]+)\)$")


def parse_certifications(lines: list[Line]) -> list[Certification]:
    results = []
    for item in split_items(lines):
        date, text = find_duration(item.text)
        if not text:
            continue
        cert = Certification(name=text, date=date)

        paren = ISSUER_PAREN_RE.match(text)
        pieces = ISSUER_SPLIT_RE.split(text, maxsplit=1)
        if paren:
            cert.name, cert.issuer = paren.group(1), paren.group(2)
        elif len(pieces) == 2 and len(pieces[1].split()) <= 6:
            cert.name, cert.issuer = pieces

        urls = [u for u in item.links if u.lower().startswith("http")] + find_urls(item.text)
        cert.url = urls[0] if urls else None
        if cert.issuer and find_urls(cert.issuer):
            cert.issuer = None
        results.append(cert)
    return results


def parse_achievements(lines: list[Line]) -> list[str]:
    return [item.text for item in split_items(lines)]
