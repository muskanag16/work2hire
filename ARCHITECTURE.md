# Architecture

## Overview

Two separate apps that talk over one REST endpoint.

```
┌──────────────────────────┐        POST /api/resume/parse        ┌──────────────────────────────┐
│  frontend (React + Vite) │  ── multipart/form-data (PDF) ──▶   │  backend (FastAPI)           │
│                          │                                      │                              │
│  upload page             │  ◀── JSON { success, profile } ──    │  validate file               │
│  processing screen       │                                      │  extract text (PyMuPDF)      │
│  portfolio renderer      │                                      │  parse into sections         │
└──────────────────────────┘                                      │  validate (Pydantic)         │
                                                                  └──────────────────────────────┘
```

- **Backend** owns everything about understanding the resume: validation, PDF text extraction, parsing, and the response schema.
- **Frontend** owns presentation: the upload flow, all the UI states, and turning the profile JSON into a portfolio.
- No database. The PDF is read into memory, parsed, and dropped when the request ends. Our code never writes it to disk (FastAPI/Starlette may spool a large upload to a temp file for the length of the request).

## Backend

```
backend/app/
├── main.py            FastAPI app, CORS, error handlers, health route
├── config.py          Settings loaded from environment / .env
├── errors.py          ResumeError: one exception type carrying status + code + message
├── schemas.py         Pydantic models (Profile, Experience, Project, ...)
├── routes.py          POST /api/resume/parse
└── parser/
    ├── pdf_reader.py  PDF bytes → list of Line objects (text, font size, bold, x, links)
    ├── sections.py    Split lines into header + named sections using heading aliases
    ├── header.py      Name, headline, email, phone, location, profile links
    ├── entries.py     Split a section into entries (one job, one project, ...)
    ├── fields.py      Small regex helpers: dates, URLs, emails, phones, grades
    ├── education.py   Education entries
    ├── experience.py  Experience entries
    ├── projects.py    Project entries
    ├── skills.py      Skill groups ("Languages: Python, Java")
    ├── lists.py       Certifications and achievements
    └── resume.py      parse_resume(): wires the above together → Profile
```

### Request flow

1. `routes.py` checks the extension, size, emptiness and the `%PDF-` signature.
2. `pdf_reader.read_pdf()` opens the bytes with PyMuPDF and rejects corrupted, encrypted, oversized and text-less files.
3. It rebuilds visual lines from text spans. Spans on the same baseline get merged, so `"Software Intern      Jun 2023 – Aug 2023"` stays one line even when the date is right-aligned in its own text block. Each line keeps its font size, bold flag, x-position and any hyperlinks that overlap it.
4. `sections.split_sections()` walks the lines and starts a new section whenever a line looks like a known heading.
5. Each section goes to its own parser. They all share `entries.split_entries()`, which groups lines into entries using bullets, dates, bold text and indentation.
6. `resume.parse_resume()` builds a `Profile`, and Pydantic validates it before it goes back to the client.

### Why rule-based parsing and not an LLM

- Works offline with no API key, which the brief asks for.
- Deterministic: the same PDF always gives the same output, so it's testable.
- Can't hallucinate. Every value in the response is text that actually appears in the PDF.
- The trade-off is that unusual layouts parse less well. That's documented, and the parser is split into small modules so an LLM step could be added later as an optional extra.

### Errors

Every expected failure raises `ResumeError(status, code, message)`. One exception handler turns it into
`{ "success": false, "error": { "code", "message" } }`. Unexpected exceptions are logged with a stack trace
and returned as a generic `INTERNAL_ERROR`, so internals never leak to the client. We log file size and page
count only, never resume text.

## Frontend

```
frontend/src/
├── App.tsx                  Holds the app state (idle → processing → done/error) and switches screens
├── types/profile.ts         TypeScript mirror of backend schemas.py
├── services/resumeApi.ts    The only place that calls the backend; maps failures to friendly errors
├── utils/validateFile.ts    Client-side type/size checks
├── utils/text.ts            Small helpers (initials, URL display)
└── components/
    ├── upload/              UploadPage, Dropzone, ProcessingScreen, HowItWorks
    ├── portfolio/           Portfolio + one component per section
    └── common/              Logo, brand icons
```

### State

There's one piece of state in `App.tsx`:

```ts
type AppState =
  | { status: 'idle'; error?: string }
  | { status: 'processing'; fileName: string }
  | { status: 'done'; profile: Profile }
```

There are only three screens and the data flows one way, so plain `useState` is enough and no router or state library is needed.
Duplicate submissions are blocked because the upload screen isn't rendered while `status === 'processing'`.

### Rendering rule

Every section component starts with an early return:

```tsx
if (items.length === 0) return null
```

So a resume without projects gets no Projects heading and no empty card. The navbar links are built from the
same "has data" checks, so they always match the sections that are actually on the page.

## Configuration

| Variable | Where | Default | Purpose |
|---|---|---|---|
| `MAX_UPLOAD_MB` | backend | `5` | Upload size limit |
| `MAX_PAGES` | backend | `10` | Page limit |
| `CORS_ORIGINS` | backend | `http://localhost:5173` | Allowed frontend origins (comma-separated) |
| `VITE_API_URL` | frontend | empty | Backend URL. Leave empty in dev, where Vite proxies `/api` to port 8000 |

## Testing

- `backend/tests/` — pytest. Synthetic resume PDFs are generated at test time with PyMuPDF, so there are no real resumes in the repo.
  Covers the field regexes, section detection, each section parser, the full parse, and every API error code.
- Frontend — `npm run build` (type-check + production build) plus a manual run-through of the flows listed in the README.
