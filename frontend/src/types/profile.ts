// Mirrors backend/app/schemas.py. If you change one, change the other.

export interface Link {
  label: string
  url: string
}

export interface Education {
  institution: string | null
  degree: string | null
  field_of_study: string | null
  duration: string | null
  grade: string | null
  details: string[]
}

export interface Experience {
  role: string | null
  organization: string | null
  location: string | null
  duration: string | null
  highlights: string[]
}

export interface Project {
  name: string
  description: string | null
  highlights: string[]
  technologies: string[]
  url: string | null
  duration: string | null
}

export interface SkillGroup {
  category: string | null
  items: string[]
}

export interface Certification {
  name: string
  issuer: string | null
  date: string | null
  url: string | null
}

export interface Profile {
  name: string | null
  headline: string | null
  summary: string | null
  email: string | null
  phone: string | null
  location: string | null
  links: Link[]
  education: Education[]
  experience: Experience[]
  skills: SkillGroup[]
  projects: Project[]
  certifications: Certification[]
  achievements: string[]
}

export interface ParseMeta {
  pages: number
  sections_found: string[]
}

export interface ParseResult {
  profile: Profile
  meta: ParseMeta
}
