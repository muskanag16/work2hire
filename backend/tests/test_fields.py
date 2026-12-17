from app.parser.fields import (
    find_duration, find_email, find_grade, find_phone, find_urls, is_profile_link, link_label, split_parts,
)


def test_find_email():
    assert find_email("Contact: jane.doe+cv@example.co.in | 98765") == "jane.doe+cv@example.co.in"
    assert find_email("no email here") is None


def test_find_phone_accepts_common_formats():
    assert find_phone("Phone: +91 98765 43210") == "+91 98765 43210"
    assert find_phone("(555) 123-4567") == "(555) 123-4567"


def test_find_phone_ignores_date_ranges_and_short_numbers():
    assert find_phone("2019 - 2023") is None
    assert find_phone("Room 1234") is None


def test_find_duration_ranges():
    assert find_duration("Software Intern May 2023 – Jul 2023") == ("May 2023 – Jul 2023", "Software Intern")
    assert find_duration("Analyst | Jan 2022 - Present")[0] == "Jan 2022 - Present"
    assert find_duration("B.Tech 2021-2025")[0] == "2021-2025"
    assert find_duration("08/2020 to 05/2022")[0] == "08/2020 to 05/2022"


def test_find_duration_single_and_parenthesised():
    assert find_duration("AWS Practitioner (2024)") == ("2024", "AWS Practitioner")
    assert find_duration("Expected May 2026")[0] == "Expected May 2026"
    assert find_duration("No dates at all") == (None, "No dates at all")


def test_find_grade():
    assert find_grade("B.Tech | CGPA: 8.7/10")[0] == "CGPA: 8.7/10"
    assert find_grade("Class XII 92.4%")[0] == "92.4%"
    assert find_grade("8.2 CGPA")[0] == "8.2 CGPA"
    assert find_grade("B.Tech in CSE")[0] is None


def test_find_urls_skips_email_domains():
    urls = find_urls("jane@gmail.com | github.com/jane | https://jane.dev/")
    assert urls == ["https://github.com/jane", "https://jane.dev/"]


def test_link_label_and_profile_detection():
    assert link_label("https://www.linkedin.com/in/jane") == "LinkedIn"
    assert link_label("https://jane.dev") == "Website"
    assert is_profile_link("https://github.com/jane")
    assert not is_profile_link("https://github.com/jane/some-repo")


def test_split_parts():
    assert split_parts("Acme Corp | Remote | Jan 2022") == ["Acme Corp", "Remote", "Jan 2022"]
    assert split_parts("Data Analyst · SQL") == ["Data Analyst", "SQL"]
