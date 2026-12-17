# Project Plan — Resume to Portfolio

## What we are building

A web app where someone uploads a PDF resume and gets back a portfolio website built from it.
No forms to fill in, no account, no database. Upload → parse → portfolio.

## Requirements (from the Work2Hire brief)

### Functional
| # | Requirement | How it's covered |
|---|---|---|
| F1 | Upload a PDF resume | Drag-and-drop + file picker on the landing page |
| F2 | Extract relevant information | PyMuPDF text extraction + rule-based parser in the backend |
| F3 | Process and organise the data | Parser groups content into sections, Pydantic validates the result |
| F4 | Generate a portfolio automatically | React renders portfolio sections straight from the API response |
| F5 | Clean, professional UI | Tailwind, one consistent colour palette (navy/blue), simple layout |
| F6 | Works on desktop and mobile | Responsive layouts, checked at mobile/tablet/desktop widths |
| F7 | Handle invalid files and failures | Validation on both frontend and backend, clear error messages |
| F8 | Don't show empty sections or invent details | Every section component returns `null` when there's no data; parser never fills in guesses |

### Non-functional
- Runs locally with no API keys or paid services.
- Resumes are never stored. The file is read into memory, parsed, and thrown away.
- Setup should take a few minutes and be documented step by step.
- The code should be small enough to explain in an interview and easy to modify.

## User journey

1. Open the app → see the landing page with an upload box.
2. Drop a PDF (or click to browse). The app checks the type and size right away.
3. Click **Generate portfolio** → a processing screen shows while the backend works.
4. The portfolio appears. From there the user can print/save it as PDF, look at the raw extracted JSON, or start over with another file.
5. If anything goes wrong (wrong file, scanned PDF, backend down), they get a plain-English message and can try again.

## Phases

| Phase | Output |
|---|---|
| 0. Planning | This file, `ARCHITECTURE.md`, `API_SPECIFICATION.md` |
| 1. Setup | `frontend/` (Vite + React + TS + Tailwind) and `backend/` (FastAPI) both start |
| 2. Upload UI | Landing page, dropzone, validation, loading/error states |
| 3. Backend API | `POST /api/resume/parse` with file validation and PDF text extraction |
| 4. Parser | Contact info, sections, education, experience, projects, skills, certifications, achievements |
| 5. Portfolio | Reusable section components that only render when they have data |
| 6. Integration | API service layer, error mapping, duplicate-submit protection, reset |
| 7. Polish | Spacing, typography, responsive checks, print styles |
| 8. Testing | pytest suite for parser + API, frontend build, manual end-to-end run |
| 9. Docs | README, implementation notes, screenshots, `.env.example` |
| 10. Verification | Full run-through and final checklist |

## Parsing strategy (short version)

Rule-based, no LLM. Reasons: it works offline, it's free, it's deterministic, and it can't make things up.

1. Pull text out of the PDF with PyMuPDF, keeping font size, boldness, x-position and hyperlinks for each line.
2. Find section headings by matching against a list of common heading names ("Work Experience", "Internships", "Technical Skills", ...).
3. The text above the first heading is the header: name (largest font), headline, contact details.
4. Each section has its own small parser (education, experience, projects, ...).
5. Anything we can't place confidently is left out rather than guessed.

## Risks and edge cases

| Risk | Plan |
|---|---|
| Scanned / image-only PDF | Detect "no text" and return a clear `NO_TEXT_FOUND` error (OCR is out of scope) |
| Two-column resume layouts | Best effort; listed as a known limitation |
| Unusual section names | Heading alias list + a fallback that treats short ALL-CAPS/bold lines as headings |
| Password-protected PDF | Detected and reported |
| Non-PDF renamed to `.pdf` | Check the `%PDF-` file signature, not just the extension |
| Huge files | 5 MB / 10 page limits (configurable) |
| Backend not running | Frontend shows "can't reach the server" instead of hanging |
| Parser misses a field | Section is simply hidden; raw JSON viewer helps explain what was found |

## How this maps to the evaluation criteria

| Criterion | Weight | Where it's addressed |
|---|---|---|
| End-to-end functionality | 30% | Real upload → real parse → real portfolio, no sample data in the flow |
| UI/UX and portfolio design | 25% | Landing page, processing state, polished responsive portfolio |
| Backend and API integration | 20% | FastAPI endpoint, consistent JSON errors, typed models, Swagger docs |
| Code quality and structure | 15% | Small modules, one parser per section, tests |
| Documentation | 10% | README with setup, API docs, screenshots, approach notes |

## Out of scope

Auth, payments, database, multiple templates, custom domains, editing the portfolio, OCR.
