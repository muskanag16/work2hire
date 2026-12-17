"""Full parse of the synthetic resumes in samples.py."""

import pytest

from app.parser.pdf_reader import read_pdf
from app.parser.resume import parse_resume
from tests import samples


def parse(pdf_bytes):
    profile, found = parse_resume(read_pdf(pdf_bytes, max_pages=10).lines)
    return profile, found


@pytest.fixture(scope="module")
def full():
    return parse(samples.full_resume_pdf())


def test_full_resume_header(full):
    profile, _ = full
    assert profile.name == "Riya Kapoor"
    assert profile.headline == "Full Stack Developer"
    assert profile.email == "riya.kapoor@example.com"
    assert profile.phone == "+91 98765 43210"
    assert profile.location == "Jaipur, Rajasthan"
    assert {link.label for link in profile.links} == {"LinkedIn", "GitHub"}


def test_full_resume_sections_found(full):
    _, found = full
    assert found == ["summary", "education", "experience", "projects", "skills", "certifications", "achievements"]


def test_full_resume_education(full):
    profile, _ = full
    first, second = profile.education
    assert first.institution == "Indian Institute of Information Technology, Kota"
    assert first.degree == "B.Tech"
    assert first.field_of_study == "Computer Science and Engineering"
    assert first.duration == "2022 – 2026"
    assert first.grade == "CGPA: 8.7/10"
    assert second.institution == "Delhi Public School, Jaipur"
    assert second.grade == "Percentage: 92.4%"


def test_full_resume_experience(full):
    profile, _ = full
    first, second = profile.experience
    assert first.role == "Software Engineer Intern"
    assert first.organization == "Northwind Analytics"
    assert first.location == "Bengaluru"
    assert first.duration == "May 2025 – Jul 2025"
    assert len(first.highlights) == 2
    assert first.highlights[0].endswith("updated by hand.")  # wrapped bullet joined back together
    assert second.organization == "Bluefin Labs"
    assert second.location == "Remote"


def test_full_resume_projects(full):
    profile, _ = full
    first, second = profile.projects
    assert first.name == "CampusCart"
    assert first.technologies == ["React", "Node.js", "MongoDB"]
    assert first.url == "https://github.com/riyakapoor-demo/campuscart"
    assert second.name == "Expense Splitter"
    assert second.url is None


def test_full_resume_skills_certs_achievements(full):
    profile, _ = full
    assert [g.category for g in profile.skills] == ["Languages", "Frameworks", "Tools"]
    assert "TypeScript" in profile.skills[0].items
    cert = profile.certifications[0]
    assert (cert.name, cert.issuer, cert.date) == ("AWS Certified Cloud Practitioner", "Amazon Web Services", "2024")
    assert len(profile.achievements) == 2


def test_project_repo_link_is_not_listed_as_a_profile_link(full):
    profile, _ = full
    assert all("campuscart" not in link.url for link in profile.links)


def test_unlisted_sections_are_dropped(full):
    profile, _ = full
    everything = profile.model_dump_json()
    assert "Chess" not in everything  # from the Hobbies section


def test_minimal_resume_leaves_missing_fields_empty():
    profile, found = parse(samples.minimal_resume_pdf())
    assert found == ["education", "skills"]
    assert profile.name == "Arjun Nair"
    assert profile.headline is None
    assert profile.phone is None
    assert profile.summary is None
    assert profile.experience == [] and profile.projects == [] and profile.certifications == []
    assert profile.education[0].institution == "National Institute of Technology, Calicut"
    assert profile.skills[0].category is None
    assert profile.skills[0].items == ["Python", "MATLAB", "AutoCAD", "SolidWorks"]


def test_unusual_resume_layout():
    profile, found = parse(samples.unusual_resume_pdf())
    assert profile.name == "Meera Iyer"  # converted from ALL CAPS
    assert profile.location == "Pune, Maharashtra"
    assert [link.url for link in profile.links] == ["https://meeraiyer.dev"]
    assert "summary" in found and "experience" in found

    job = profile.experience[0]
    assert (job.role, job.organization, job.duration) == ("Data Analyst", "Orbit Retail", "Jan 2023 - Present")

    assert [(g.category, g.items) for g in profile.skills] == [
        ("Analytics", ["SQL", "Python", "Pandas", "Excel"]),
        ("Visualisation", ["Power BI", "Tableau"]),
    ]
    # "VOLUNTEER WORK" isn't a heading we know, so its text must not leak into skills.
    assert all("community" not in item for g in profile.skills for item in g.items)
    assert profile.achievements == ["Employee of the Quarter, Q3 2023"]
