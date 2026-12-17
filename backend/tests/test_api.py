import pytest
from fastapi.testclient import TestClient

from app.config import get_settings
from app.main import app
from tests import samples

client = TestClient(app, raise_server_exceptions=False)
URL = "/api/resume/parse"


def upload(data: bytes, filename="resume.pdf", content_type="application/pdf"):
    return client.post(URL, files={"file": (filename, data, content_type)})


def assert_error(response, status: int, code: str):
    assert response.status_code == status, response.text
    body = response.json()
    assert body["success"] is False
    assert body["error"]["code"] == code
    assert body["error"]["message"]


def test_health():
    assert client.get("/api/health").json() == {"status": "ok"}


def test_parse_valid_resume():
    response = upload(samples.full_resume_pdf())
    assert response.status_code == 200
    body = response.json()
    assert body["success"] is True
    assert body["profile"]["name"] == "Riya Kapoor"
    assert body["meta"]["pages"] == 1
    assert "experience" in body["meta"]["sections_found"]


def test_missing_file():
    assert_error(client.post(URL), 400, "MISSING_FILE")


def test_wrong_extension():
    assert_error(upload(b"hello", filename="resume.docx", content_type="application/msword"), 415, "UNSUPPORTED_FILE_TYPE")


def test_renamed_non_pdf():
    assert_error(upload(b"PK\x03\x04 this is really a zip file"), 415, "NOT_A_PDF")


def test_empty_file():
    assert_error(upload(b""), 400, "EMPTY_FILE")


def test_corrupted_pdf():
    assert_error(upload(b"%PDF-1.7\n this is not really a pdf \n%%EOF"), 422, "CORRUPTED_PDF")


def test_password_protected_pdf():
    assert_error(upload(samples.encrypted_pdf()), 422, "PASSWORD_PROTECTED")


def test_scanned_pdf_without_text():
    assert_error(upload(samples.image_only_pdf()), 422, "NO_TEXT_FOUND")


def test_pdf_with_text_but_nothing_resume_like():
    assert_error(upload(samples.not_a_resume_pdf()), 422, "NO_PROFILE_DATA")


def test_too_many_pages():
    pdf = samples.render_pdf(samples.MINIMAL_RESUME, pages=get_settings().max_pages + 1)
    assert_error(upload(pdf), 422, "TOO_MANY_PAGES")


def test_file_too_large(monkeypatch):
    monkeypatch.setattr(get_settings(), "max_upload_mb", 0.01)  # ~10 KB
    big = b"%PDF-1.7\n" + b"0" * 20_000
    assert_error(upload(big), 413, "FILE_TOO_LARGE")


def test_unexpected_error_is_hidden_from_client(monkeypatch):
    def boom(*_):
        raise RuntimeError("secret internal detail")

    monkeypatch.setattr("app.routes.parse_resume", boom)
    response = upload(samples.full_resume_pdf())
    assert_error(response, 500, "INTERNAL_ERROR")
    assert "secret" not in response.text


@pytest.mark.parametrize("origin", ["http://localhost:5173"])
def test_cors_allows_frontend(origin):
    response = client.options(URL, headers={"Origin": origin, "Access-Control-Request-Method": "POST"})
    assert response.headers.get("access-control-allow-origin") == origin
