import { GraduationCap } from 'lucide-react'
import type { Education as EducationItem } from '../../types/profile'
import GlowCard from '../common/GlowCard'
import Section from './Section'

export default function Education({ items, number }: { items: EducationItem[]; number: string }) {
  if (items.length === 0) return null

  return (
    <Section id="education" number={number} eyebrow="Education" title="Where I studied">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {items.map((edu, i) => {
          const degree = [edu.degree, edu.field_of_study].filter(Boolean).join(' in ')
          // Show the degree as the title when we have it; otherwise the institution.
          const title = degree || edu.institution
          const subtitle = degree ? edu.institution : null

          return (
            <GlowCard as="article" key={i} className="reveal flex flex-col p-7 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <span className="grid size-12 place-items-center rounded-2xl bg-linear-to-br from-violet-500/20 to-sky-400/20 text-violet-200 ring-1 ring-white/10">
                  <GraduationCap className="size-6" />
                </span>
                {edu.duration && <span className="font-mono text-xs text-zinc-500">{edu.duration}</span>}
              </div>

              <h3 className="mt-6 font-display text-xl font-semibold break-words text-white sm:text-2xl">{title}</h3>
              {subtitle && <p className="mt-1.5 text-zinc-400">{subtitle}</p>}

              {edu.details.length > 0 && (
                <ul className="mt-4 space-y-1.5 text-sm text-zinc-400">
                  {edu.details.map((detail, j) => (
                    <li key={j}>{detail}</li>
                  ))}
                </ul>
              )}

              {edu.grade && (
                <div className="mt-auto pt-6">
                  <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3.5 py-1.5 font-mono text-xs text-emerald-300">
                    <span className="size-1.5 rounded-full bg-emerald-400" />
                    {edu.grade}
                  </span>
                </div>
              )}
            </GlowCard>
          )
        })}
      </div>
    </Section>
  )
}
