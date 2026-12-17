"""Write the synthetic test resumes to ../samples so you can upload them in the UI.

Run from the backend folder:  python -m scripts.make_samples
"""

from pathlib import Path

from tests import samples

OUT_DIR = Path(__file__).resolve().parents[2] / "samples"

FILES = {
    "full-resume.pdf": samples.full_resume_pdf,
    "minimal-resume.pdf": samples.minimal_resume_pdf,
    "unusual-headings-resume.pdf": samples.unusual_resume_pdf,
    "scanned-no-text.pdf": samples.image_only_pdf,
    "password-protected.pdf": samples.encrypted_pdf,
}


def main() -> None:
    OUT_DIR.mkdir(exist_ok=True)
    for name, make in FILES.items():
        (OUT_DIR / name).write_bytes(make())
        print(f"wrote samples/{name}")
    (OUT_DIR / "not-really-a-pdf.pdf").write_text("This is a text file with a .pdf extension.")
    print("wrote samples/not-really-a-pdf.pdf")


if __name__ == "__main__":
    main()
