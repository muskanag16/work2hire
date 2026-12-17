"""Turn PDF bytes into a list of text lines with a bit of layout info.

PyMuPDF gives us text "spans" (runs of text in one font). Resume templates often
put the date in a separate right-aligned text box, so the same visual line can
come back as two unrelated blocks. To undo that we group spans by their baseline
and rebuild each visual line ourselves.

Each Line keeps the font size, whether it's bold, its x-position and any links
that sit on it. The section/entry parsers use these as hints.
"""

from dataclasses import dataclass, field

import pymupdf

from app.errors import ResumeError

# Two spans further apart than this (in multiples of font size) on the same
# line are joined with " | " so later code can treat them as separate parts.
GAP_FACTOR = 1.5
SAME_LINE_TOLERANCE = 2.5  # points

TEXT_REPLACEMENTS = {
    " ": " ",
    "ﬀ": "ff", "ﬁ": "fi", "ﬂ": "fl", "ﬃ": "ffi", "ﬄ": "ffl",
    "‘": "'", "’": "'", "“": '"', "”": '"',
}


@dataclass
class Line:
    text: str
    size: float
    bold: bool
    x0: float
    page: int
    links: list[str] = field(default_factory=list)


@dataclass
class PdfText:
    lines: list[Line]
    page_count: int


def clean_text(text: str) -> str:
    for old, new in TEXT_REPLACEMENTS.items():
        text = text.replace(old, new)
    return " ".join(text.split())


def is_bold_span(span: dict) -> bool:
    font = span["font"].lower()
    return bool(span["flags"] & 16) or any(w in font for w in ("bold", "black", "heavy", "semibold"))


def read_pdf(data: bytes, max_pages: int) -> PdfText:
    try:
        doc = pymupdf.open(stream=data, filetype="pdf")
    except Exception:
        raise ResumeError(422, "CORRUPTED_PDF", "This PDF looks damaged and couldn't be opened. Try exporting it again.")

    with doc:
        if doc.needs_pass:
            raise ResumeError(422, "PASSWORD_PROTECTED", "This PDF is password-protected. Please upload an unlocked copy.")
        if doc.page_count == 0:
            raise ResumeError(422, "CORRUPTED_PDF", "This PDF has no pages.")
        if doc.page_count > max_pages:
            raise ResumeError(
                422, "TOO_MANY_PAGES",
                f"This PDF has {doc.page_count} pages. Resumes up to {max_pages} pages are supported.",
            )

        lines: list[Line] = []
        try:
            for page in doc:
                lines.extend(read_page(page))
        except Exception:
            raise ResumeError(422, "CORRUPTED_PDF", "Part of this PDF couldn't be read. Try exporting it again.")

        total_chars = sum(len(line.text) for line in lines)
        if total_chars < 20:
            raise ResumeError(
                422, "NO_TEXT_FOUND",
                "We couldn't find any text in this PDF. It may be a scanned image. "
                "Please upload a PDF exported from Word, Google Docs or similar.",
            )
        return PdfText(lines=lines, page_count=doc.page_count)


def read_page(page: pymupdf.Page) -> list[Line]:
    links = [(pymupdf.Rect(link["from"]), link["uri"]) for link in page.get_links() if link.get("uri")]

    spans = []
    for block in page.get_text("dict")["blocks"]:
        for line in block.get("lines", []):
            for span in line["spans"]:
                if span["text"].strip():
                    spans.append(span)

    # Group spans that share a baseline into rows, top to bottom.
    spans.sort(key=lambda s: (round(s["origin"][1], 1), s["bbox"][0]))
    rows: list[list[dict]] = []
    for span in spans:
        if rows and abs(rows[-1][0]["origin"][1] - span["origin"][1]) <= SAME_LINE_TOLERANCE:
            rows[-1].append(span)
        else:
            rows.append([span])

    return [build_line(row, page.number, links) for row in rows]


def build_line(row: list[dict], page_number: int, links: list[tuple[pymupdf.Rect, str]]) -> Line:
    row.sort(key=lambda s: s["bbox"][0])

    text = ""
    prev = None
    for span in row:
        if prev is not None:
            gap = span["bbox"][0] - prev["bbox"][2]
            text += " | " if gap > prev["size"] * GAP_FACTOR else " "
        text += span["text"]
        prev = span

    # A line counts as bold if most of its characters are bold.
    bold_chars = sum(len(s["text"].strip()) for s in row if is_bold_span(s))
    all_chars = sum(len(s["text"].strip()) for s in row)

    bbox = pymupdf.Rect(row[0]["bbox"])
    for span in row[1:]:
        bbox |= pymupdf.Rect(span["bbox"])
    line_links = [uri for rect, uri in links if rect.intersects(bbox)]

    return Line(
        text=clean_text(text),
        size=round(max(s["size"] for s in row), 1),
        bold=bold_chars > all_chars / 2,
        x0=bbox.x0,
        page=page_number,
        links=line_links,
    )
