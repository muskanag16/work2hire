"""Synthetic resumes for tests and demos.

Everything here is made up. The PDFs are rendered from HTML with PyMuPDF, so
they behave like real exported resumes: wrapped lines, bullet glyphs,
right-aligned dates and clickable links.
"""

import pymupdf

STYLE = """
<style>
  body { font-family: sans-serif; font-size: 10pt; }
  h1 { font-size: 22pt; margin: 0; }
  h2 { font-size: 12.5pt; margin: 12pt 0 4pt 0; }
  p { margin: 1pt 0; }
  ul { margin: 2pt 0 6pt 0; }
  td { padding: 0; }
</style>
"""


def dated_row(left: str, right: str) -> str:
    return (
        '<table style="width:100%"><tr>'
        f"<td><b>{left}</b></td><td style=\"text-align:right\">{right}</td>"
        "</tr></table>"
    )


FULL_RESUME = STYLE + f"""
<h1>Riya Kapoor</h1>
<p>Full Stack Developer</p>
<p>riya.kapoor@example.com | +91 98765 43210 | Jaipur, Rajasthan |
   <a href="https://www.linkedin.com/in/riya-kapoor-demo">LinkedIn</a> |
   <a href="https://github.com/riyakapoor-demo">GitHub</a></p>

<h2>PROFESSIONAL SUMMARY</h2>
<p>Final-year computer science student who enjoys building web products end to end, from database design
to polished user interfaces. Comfortable with React, Node.js and Python.</p>

<h2>EDUCATION</h2>
{dated_row("Indian Institute of Information Technology, Kota", "2022 – 2026")}
<p>B.Tech in Computer Science and Engineering | CGPA: 8.7/10</p>
{dated_row("Delhi Public School, Jaipur", "2022")}
<p>Class XII (CBSE) | Percentage: 92.4%</p>

<h2>EXPERIENCE</h2>
{dated_row("Software Engineer Intern", "May 2025 – Jul 2025")}
<p>Northwind Analytics, Bengaluru</p>
<ul>
  <li>Built a reporting dashboard in React and TypeScript used by the sales team every day, replacing a set of
      spreadsheets that had to be updated by hand.</li>
  <li>Reduced API response time by 35% by adding Redis caching to the slowest endpoints.</li>
</ul>
{dated_row("Web Development Intern", "Dec 2024 – Feb 2025")}
<p>Bluefin Labs | Remote</p>
<ul>
  <li>Implemented authentication and role-based access for an internal admin panel.</li>
</ul>

<h2>PROJECTS</h2>
<p><b>CampusCart</b> | React, Node.js, MongoDB | <a href="https://github.com/riyakapoor-demo/campuscart">GitHub</a></p>
<ul>
  <li>Marketplace for students to buy and sell used books and electronics within campus.</li>
  <li>Added real-time chat between buyers and sellers using Socket.IO.</li>
</ul>
<p><b>Expense Splitter</b> | Python, FastAPI, PostgreSQL</p>
<ul>
  <li>REST API that tracks shared expenses in a group and works out who owes whom.</li>
</ul>

<h2>TECHNICAL SKILLS</h2>
<p><b>Languages:</b> Python, JavaScript, TypeScript, C++, SQL</p>
<p><b>Frameworks:</b> React, Node.js, Express, FastAPI, Tailwind CSS</p>
<p><b>Tools:</b> Git, Docker, Postman, Linux</p>

<h2>CERTIFICATIONS</h2>
<ul>
  <li>AWS Certified Cloud Practitioner – Amazon Web Services (2024)</li>
  <li>Machine Learning Specialization by Coursera, 2023</li>
</ul>

<h2>ACHIEVEMENTS</h2>
<ul>
  <li>Finalist, Smart India Hackathon 2024 among 200+ teams.</li>
  <li>Solved 400+ problems on LeetCode with a peak contest rating of 1850.</li>
</ul>

<h2>HOBBIES</h2>
<p>Chess, cycling, sketching</p>
"""

MINIMAL_RESUME = STYLE + """
<h1>Arjun Nair</h1>
<p>arjun.nair@example.com</p>

<h2>Education</h2>
<p><b>National Institute of Technology, Calicut</b></p>
<p>B.Tech in Mechanical Engineering, 2021 – 2025</p>

<h2>Skills</h2>
<p>Python, MATLAB, AutoCAD, SolidWorks</p>
"""

# Different headings, "Role at Company" format, dates on their own line,
# skill categories on separate lines, an ALL CAPS heading we don't know about.
UNUSUAL_RESUME = STYLE + """
<h1>MEERA IYER</h1>
<p>Data Analyst · SQL · Power BI</p>
<p>Pune, Maharashtra</p>
<p>meera.iyer@example.com | meeraiyer.dev</p>

<h2>PROFESSIONAL PROFILE</h2>
<p>Analyst with two years of experience turning messy operational data into dashboards that people actually use.</p>

<h2>WORK HISTORY</h2>
<p><b>Data Analyst at Orbit Retail</b></p>
<p>Jan 2023 - Present</p>
<ul>
  <li>Own the weekly sales dashboard used by regional managers.</li>
  <li>Automated a manual Excel report, saving about six hours a week.</li>
</ul>

<h2>TECH STACK</h2>
<p><b>Analytics</b></p>
<p>SQL, Python, Pandas, Excel</p>
<p><b>Visualisation</b></p>
<p>Power BI, Tableau</p>

<h2>VOLUNTEER WORK</h2>
<p>Taught basic spreadsheet skills at a community centre on weekends.</p>

<h2>HONOURS</h2>
<p>Employee of the Quarter, Q3 2023</p>
"""


def render_pdf(html: str, pages: int = 1) -> bytes:
    doc = pymupdf.open()
    for _ in range(pages):
        page = doc.new_page()
        page.insert_htmlbox(pymupdf.Rect(45, 40, 550, 810), html)
    return doc.tobytes()


def full_resume_pdf() -> bytes:
    return render_pdf(FULL_RESUME)


def minimal_resume_pdf() -> bytes:
    return render_pdf(MINIMAL_RESUME)


def unusual_resume_pdf() -> bytes:
    return render_pdf(UNUSUAL_RESUME)


def image_only_pdf() -> bytes:
    """Stands in for a scanned resume: a page with shapes but no text."""
    doc = pymupdf.open()
    page = doc.new_page()
    page.draw_rect(pymupdf.Rect(50, 50, 300, 200), color=(0, 0, 0), fill=(0.8, 0.8, 0.8))
    return doc.tobytes()


def encrypted_pdf() -> bytes:
    doc = pymupdf.open(stream=minimal_resume_pdf(), filetype="pdf")
    return doc.tobytes(encryption=pymupdf.PDF_ENCRYPT_AES_256, user_pw="secret", owner_pw="secret")


def not_a_resume_pdf() -> bytes:
    doc = pymupdf.open()
    doc.new_page().insert_text((50, 72), "Grocery list: milk, eggs, bread and some apples", fontsize=11)
    return doc.tobytes()
