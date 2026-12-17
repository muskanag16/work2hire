import { useActiveSection } from '../../hooks/useActiveSection'
import { useReveal } from '../../hooks/useReveal'
import type { ParseResult, Profile } from '../../types/profile'
import { initials } from '../../utils/text'
import Backdrop from '../common/Backdrop'
import About from './About'
import Achievements from './Achievements'
import Certifications from './Certifications'
import Contact from './Contact'
import Education from './Education'
import ExperienceSection from './ExperienceSection'
import Hero from './Hero'
import PortfolioToolbar from './PortfolioToolbar'
import Projects from './Projects'
import Skills from './Skills'
import Stats from './Stats'

const YEAR = new Date().getFullYear()

interface Props {
  result: ParseResult
  fileName: string
  onStartOver: () => void
}

/** Which sections have something to show. Drives the page, the nav links and the section numbers. */
function visibleSections(p: Profile) {
  return [
    { id: 'about', label: 'About', show: Boolean(p.summary) },
    { id: 'experience', label: 'Experience', show: p.experience.length > 0 },
    { id: 'projects', label: 'Projects', show: p.projects.length > 0 },
    { id: 'skills', label: 'Skills', show: p.skills.length > 0 },
    { id: 'education', label: 'Education', show: p.education.length > 0 },
    { id: 'certifications', label: 'Certifications', show: p.certifications.length > 0 },
    { id: 'achievements', label: 'Achievements', show: p.achievements.length > 0 },
    { id: 'contact', label: 'Contact', show: Boolean(p.email || p.phone || p.links.length) },
  ].filter((s) => s.show)
}

export default function Portfolio({ result, fileName, onStartOver }: Props) {
  const { profile } = result
  const sections = visibleSections(profile)
  const active = useActiveSection(sections.map((s) => s.id))
  useReveal(profile)

  // "01", "02", ... based on what's actually on the page, so numbers never skip.
  const number = (id: string) => String(sections.findIndex((s) => s.id === id) + 1).padStart(2, '0')

  return (
    <div className="relative isolate min-h-screen overflow-x-clip">
      <Backdrop />
      <PortfolioToolbar result={result} fileName={fileName} onStartOver={onStartOver} />

      {/* Floating pill navbar */}
      <div className="pointer-events-none sticky top-[68px] z-30 flex justify-center px-3 print:hidden">
        <nav className="glass pointer-events-auto flex max-w-full items-center gap-1 rounded-full bg-ink-900/70 p-1.5 shadow-xl shadow-black/30">
          <a
            href="#top"
            className="grid size-8 shrink-0 place-items-center rounded-full bg-linear-to-br from-violet-500 to-sky-500 font-display text-xs font-bold text-white"
            aria-label="Back to top"
          >
            {initials(profile.name)}
          </a>
          <ul className="flex gap-0.5 overflow-x-auto text-sm [scrollbar-width:none]">
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className={`block rounded-full px-3.5 py-1.5 whitespace-nowrap transition-colors ${
                    active === s.id ? 'bg-white text-ink-950' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <main id="top" className="-mt-14">
        <Hero profile={profile} />
        <Stats profile={profile} />
        <About profile={profile} number={number('about')} />
        <ExperienceSection items={profile.experience} number={number('experience')} />
        <Projects items={profile.projects} number={number('projects')} />
        <Skills groups={profile.skills} number={number('skills')} />
        <Education items={profile.education} number={number('education')} />
        <Certifications items={profile.certifications} number={number('certifications')} />
        <Achievements items={profile.achievements} number={number('achievements')} />
        <Contact profile={profile} number={number('contact')} />
      </main>

      <footer className="border-t border-white/5 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-5 text-xs text-zinc-500 sm:flex-row sm:px-8">
          <span>
            © {YEAR} {profile.name ?? 'Portfolio'}
          </span>
          <span>Generated from a resume with ResumeFolio</span>
        </div>
      </footer>
    </div>
  )
}
