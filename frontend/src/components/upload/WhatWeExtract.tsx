import { Award, Briefcase, Code2, EyeOff, FolderGit2, GraduationCap, Link2, UserRound } from 'lucide-react'

const FIELDS = [
  { icon: UserRound, title: 'Name & headline', text: 'Your name, title, location and summary.' },
  { icon: Briefcase, title: 'Experience', text: 'Roles, companies, dates and bullet points.' },
  { icon: FolderGit2, title: 'Projects', text: 'Names, tech stacks, descriptions and repo links.' },
  { icon: Code2, title: 'Skills', text: 'Grouped by category when your resume groups them.' },
  { icon: GraduationCap, title: 'Education', text: 'Degrees, institutions, years and CGPA.' },
  { icon: Award, title: 'Certifications & awards', text: 'Issuer and date, when they are listed.' },
  { icon: Link2, title: 'Contact & links', text: 'Email, phone, LinkedIn, GitHub and websites.' },
]

export default function WhatWeExtract() {
  return (
    <section id="what-we-extract" className="mx-auto max-w-6xl scroll-mt-10 px-5 pb-24 sm:px-8">
      <p className="text-center font-mono text-xs tracking-widest text-sky-300 uppercase">What we extract</p>
      <h2 className="mt-3 text-center font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
        Everything a recruiter looks for
      </h2>

      <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FIELDS.map(({ icon: Icon, title, text }) => (
          <div key={title} className="glass group rounded-3xl p-6 transition hover:border-white/20">
            <Icon className="size-6 text-violet-300 transition group-hover:text-sky-300" />
            <h3 className="mt-4 font-semibold text-white">{title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">{text}</p>
          </div>
        ))}

        {/* The honesty card: what happens when something is missing. */}
        <div className="relative overflow-hidden rounded-3xl border border-emerald-400/20 bg-emerald-400/[0.06] p-6">
          <EyeOff className="size-6 text-emerald-300" />
          <h3 className="mt-4 font-semibold text-white">Nothing made up</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
            If it’s not in your resume, the section is simply left out. No filler, no invented details.
          </p>
        </div>
      </div>
    </section>
  )
}
