# Implementation Approach

A short write-up of how the app is built and why.

## The goal

Get from a PDF to a portfolio with no manual typing, and never show something that isn't in the resume. Most
decisions below come from those two rules.

## Why rule-based parsing instead of an LLM

I considered sending the resume text to an LLM and asking for JSON. It would cope better with odd layouts, but:

- the brief says the app should run locally without paid APIs or keys,
- LLMs sometimes invent details, and the brief is explicit about not doing that,
- the output would change between runs, which makes it hard to test.

So the parser is plain Python with regexes and a few layout hints. It's predictable and fully tested.
Each section has its own small module, so an LLM step could be added later as an optional extra.

## The parsing pipeline

```
PDF bytes
  → pdf_reader   rebuild visual lines (text, size, bold, x, links)
  → sections     split into header + sections by heading
  → header       name / headline / contact / links
  → entries      group section lines into entries (job, project, degree)
  → education / experience / projects / skills / lists
  → Profile (Pydantic)
```

### 1. Rebuilding lines

PyMuPDF's plain `get_text()` loses useful structure. A typical resume has the job title on the left and the date
right-aligned on the same line, but in the PDF those are often separate text blocks, so they come out as two
separate lines. Instead, I read individual spans with `get_text("dict")`, group spans whose baselines are within
2.5pt of each other, and sort each group left to right. When there's a big horizontal gap between two spans, they're
joined with ` | `, so later code can split them into parts ("Software Engineer Intern | May 2025 – Jul 2025").

Each line also keeps:
- **font size**: the name is the largest text in the header
- **bold**: entry titles are usually bold
- **x position**: a wrapped bullet line is indented more than the bullet itself
- **links**: PDF hyperlinks whose rectangle overlaps the line. This is how a "GitHub" label in a project line becomes a real URL.

### 2. Finding sections

Each section has a list of heading aliases (`"work history"`, `"internships"` → experience). Headings are normalised
first: lowercase, `&` → `and`, punctuation dropped, `E D U C A T I O N` → `education`.

A resume can also have headings I didn't think of. If those weren't detected, their content would be glued onto the
previous section. For example, a "Volunteer Work" paragraph would end up in Skills. So after the first known
heading, I remember its style (size, bold, ALL CAPS or not). Any short line with exactly that style also counts as a
heading, goes into an ignored `other` bucket, and ends the previous section. That rule only runs after a real
heading has been seen, so an ALL CAPS name at the top isn't affected.

### 3. Splitting entries

`split_entries` walks the section line by line and starts a new entry when:
- a non-bullet line comes after bullets,
- a second dated line appears, or
- a bold line comes after regular text.

Wrapped bullet text is joined back if the line is indented past the bullet or starts with a lowercase letter.

### 4. Pulling out fields

Each section parser splits the header lines into parts and classifies them:

- **Education**: degree keywords (B.Tech, Bachelor, Class XII, ...) vs institution keywords (University, Institute, IIT, ...).
  Grades come from a regex (CGPA/GPA/percentage). "B.Tech in X" gives the field of study.
- **Experience**: job-title words (engineer, intern, analyst, ...) decide which part is the role. Location is
  "City, State" or Remote/Hybrid. "Role at Company" and "Company, City" are both handled.
- **Projects**: the first part is the name. Comma lists or `Tech Stack:` lines become technologies. Links come
  from PDF annotations or URLs in the text.
- **Skills**: `Category: a, b, c`, `Category | a, b`, a category on its own line above its items, or a plain list.
- **Certifications**: issuer from ` – `, `by`, `,` or brackets, plus a date if present.

Dates are found with one regex covering `May 2023`, `05/2023`, `2023`, ranges with `-`, `–` or `to`, and
`Present`/`Current`. They're returned exactly as written rather than reformatted, so nothing is changed.

If a field can't be found it's `null`, and if an entry has neither a title nor an organisation it isn't returned
as a separate entry.

## Backend design

- **One exception type** (`ResumeError`) for every expected failure. A single handler turns it into the standard
  error JSON. Unexpected exceptions are logged with a stack trace and returned as a generic message, so internals
  never reach the client.
- **File checks don't trust the client**: the backend re-checks extension and size, and checks the `%PDF-`
  signature. The upload is read with a size cap (`read(max + 1)`), so we never load more than the limit into memory.
- **Nothing is stored**: PyMuPDF opens the PDF straight from bytes, so our code never writes the file. (Starlette
  itself spools uploads over 1 MB to a temporary file during the request and deletes it afterwards.)
- **Logs contain sizes and section names only**, never resume text or contact details.

## Frontend design

- **One state value in `App.tsx`** (`idle | processing | done`). Three screens and one-way data don't need a router
  or a state library.
- **All network code lives in `services/resumeApi.ts`**. It turns every kind of failure (offline, timeout, proxy
  error page, backend error JSON, wrong response shape) into an `ApiError` with a message that can be shown
  as-is. It also fills in default empty arrays, so components never deal with `undefined`.
- **Each section component returns `null` when empty.** The nav links come from the same checks, so they always
  match what's on the page.
- **Duplicate submissions** are impossible: the upload form isn't rendered while processing, and `generate()`
  returns early if a request is already running. Requests can be cancelled with an `AbortController`.
- **Links are filtered** with `safeUrl()`, so only `http(s)` URLs end up in `href`s.
- **Print** uses `print:hidden` for the app toolbar and nav, and `break-inside: avoid` on cards, so Save as PDF
  gives a clean document.

## Testing approach

Rather than committing real resumes (the brief asks for synthetic data), `tests/samples.py` renders fake resumes
from HTML with PyMuPDF at test time. That gives realistic PDFs (bullet glyphs, wrapped lines, right-aligned dates in
tables, clickable links) whose expected output is known exactly. The same generator writes the demo files in
`samples/`.

The frontend flow was checked in a real browser against the running backend, including network failures and slow
responses simulated with Playwright's request interception.

## Trade-offs I'd revisit with more time

- Column detection for two-column templates (cluster lines by x position before merging).
- An optional LLM pass, only for fields the rules leave empty, with the result checked against the source text so
  it can't add anything that isn't there.
- OCR for scanned PDFs.
