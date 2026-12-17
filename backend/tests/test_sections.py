from app.parser.entries import split_entries, split_items, strip_bullet
from app.parser.pdf_reader import Line
from app.parser.sections import normalize_heading, split_sections


def line(text, size=10.0, bold=False, x0=50.0, links=None):
    return Line(text=text, size=size, bold=bold, x0=x0, page=0, links=links or [])


def test_normalize_heading_handles_case_symbols_and_spacing():
    assert normalize_heading("WORK EXPERIENCE:") == "work experience"
    assert normalize_heading("Awards & Achievements") == "awards and achievements"
    assert normalize_heading("E D U C A T I O N") == "education"


def test_split_sections_uses_aliases():
    lines = [
        line("Jane Doe", size=20, bold=True),
        line("jane@example.com"),
        line("INTERNSHIPS", size=12, bold=True),
        line("Intern at Acme"),
        line("TECH STACK", size=12, bold=True),
        line("Python, SQL"),
    ]
    sections = split_sections(lines)
    assert [l.text for l in sections.header] == ["Jane Doe", "jane@example.com"]
    assert [l.text for l in sections.get("experience")] == ["Intern at Acme"]
    assert [l.text for l in sections.get("skills")] == ["Python, SQL"]


def test_unknown_heading_styled_like_known_ones_ends_section():
    lines = [
        line("SKILLS", size=12, bold=True),
        line("Python"),
        line("MENTORING WORK", size=12, bold=True),  # not in our alias list
        line("Taught weekend classes"),
    ]
    sections = split_sections(lines)
    assert [l.text for l in sections.get("skills")] == ["Python"]
    assert "other" not in sections.found


def test_all_caps_name_is_not_mistaken_for_heading():
    lines = [line("JANE DOE", size=20, bold=True), line("EDUCATION", size=12, bold=True), line("IIT Delhi")]
    sections = split_sections(lines)
    assert [l.text for l in sections.header] == ["JANE DOE"]


def test_languages_inside_skills_is_a_category_not_a_section():
    lines = [line("SKILLS", size=12, bold=True), line("Languages", bold=True), line("Python, Go")]
    sections = split_sections(lines)
    assert [l.text for l in sections.get("skills")] == ["Languages", "Python, Go"]


def test_strip_bullet():
    assert strip_bullet("• Built things") == (True, "Built things")
    assert strip_bullet("- Built things") == (True, "Built things")
    assert strip_bullet(" Built things") == (True, "Built things")
    assert strip_bullet("Node.js - backend") == (False, "Node.js - backend")


def test_split_entries_joins_wrapped_bullets_and_starts_new_entries():
    lines = [
        line("Developer | Jan 2022 - Dec 2022", bold=True),
        line("Acme"),
        line("• Built a dashboard that", x0=60),
        line("everyone used", x0=68),
        line("Intern | Jan 2021 - Jun 2021", bold=True),
        line("• Fixed bugs", x0=60),
    ]
    entries = split_entries(lines)
    assert len(entries) == 2
    assert entries[0].bullets == ["Built a dashboard that everyone used"]
    assert [h.text for h in entries[1].header] == ["Intern | Jan 2021 - Jun 2021"]


def test_split_items_merges_lowercase_continuations():
    items = split_items([line("• Won the regional"), line("coding contest", x0=50), line("• Dean's list")])
    assert [i.text for i in items] == ["Won the regional coding contest", "Dean's list"]
