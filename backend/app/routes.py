import logging

from fastapi import APIRouter, File, UploadFile

from app.config import get_settings
from app.errors import ResumeError
from app.parser.pdf_reader import read_pdf
from app.parser.resume import parse_resume
from app.schemas import ParseMeta, ParseResponse

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api")


@router.get("/health")
def health() -> dict:
    return {"status": "ok"}


async def read_upload(file: UploadFile, max_bytes: int) -> bytes:
    """Read the upload into memory, stopping as soon as it goes over the limit."""
    data = await file.read(max_bytes + 1)
    if len(data) > max_bytes:
        limit_mb = max_bytes / (1024 * 1024)
        raise ResumeError(413, "FILE_TOO_LARGE", f"This file is too large. The maximum size is {limit_mb:g} MB.")
    return data


@router.post("/resume/parse", response_model=ParseResponse)
async def parse_resume_endpoint(file: UploadFile = File(..., description="Resume in PDF format")) -> ParseResponse:
    settings = get_settings()

    filename = (file.filename or "").lower()
    if not filename.endswith(".pdf"):
        raise ResumeError(415, "UNSUPPORTED_FILE_TYPE", "Only PDF files are supported. Please upload a .pdf resume.")

    try:
        data = await read_upload(file, settings.max_upload_bytes)
    finally:
        await file.close()

    if not data:
        raise ResumeError(400, "EMPTY_FILE", "This file is empty. Please choose another PDF.")
    # Don't trust the extension: real PDFs start with "%PDF-" (allowing for a little junk before it).
    if b"%PDF-" not in data[:1024]:
        raise ResumeError(415, "NOT_A_PDF", "This file isn't a valid PDF. Please upload a PDF resume.")

    pdf = read_pdf(data, settings.max_pages)
    profile, sections_found = parse_resume(pdf.lines)

    # Only log sizes and counts, never what's in the resume.
    logger.info("Parsed resume: %d bytes, %d pages, sections=%s", len(data), pdf.page_count, sections_found)

    if profile.is_empty():
        raise ResumeError(
            422, "NO_PROFILE_DATA",
            "We read the PDF but couldn't find resume information in it. Please check it's a resume.",
        )

    return ParseResponse(profile=profile, meta=ParseMeta(pages=pdf.page_count, sections_found=sections_found))
