import { MapPin } from 'lucide-react'
import type { Experience } from '../../types/profile'
import GlowCard from '../common/GlowCard'
import Section from './Section'

export default function ExperienceSection({ items, number }: { items: Experience[]; number: string }) {
  if (items.length === 0) return null

  return (
    <Section id="experience" number={number} eyebrow="Experience" title="Where I've worked">
      <ol className="relative space-y-6">
        {/* the timeline rail */}
        <div aria-hidden="true" className="absolute top-2 bottom-2 left-[7px] w-px bg-linear-to-b from-violet-400/60 via-white/10 to-transparent sm:left-[11px]" />

        {items.map((job, i) => (
          <li key={i} className="reveal relative pl-8 sm:pl-12">
            <span className="absolute top-8 left-0 grid size-[15px] place-items-center rounded-full bg-ink-950 ring-1 ring-violet-400/60 sm:left-1">
              <span className="size-[7px] rounded-full bg-linear-to-br from-violet-400 to-sky-400" />
            </span>

            <GlowCard as="article" className="p-6 sm:p-8">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <h3 className="font-display text-2xl font-semibold text-white">{job.role ?? job.organization}</h3>
                  {job.role && job.organization && (
                    <p className="mt-1 text-lg">
                      <span className="text-zinc-500">@ </span>
                      <span className="text-gradient font-medium">{job.organization}</span>
                    </p>
                  )}
                  {job.location && (
                    <p className="mt-2 flex items-center gap-1.5 text-sm text-zinc-500">
                      <MapPin className="size-3.5 shrink-0" />
                      {job.location}
                    </p>
                  )}
                </div>
                {job.duration && (
                  <span className="self-start rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 font-mono text-xs whitespace-nowrap text-zinc-300">
                    {job.duration}
                  </span>
                )}
              </div>

              {job.highlights.length > 0 && (
                <ul className="mt-6 space-y-3 text-[15px] leading-relaxed text-zinc-400">
                  {job.highlights.map((point, j) => (
                    <li key={j} className="flex gap-3">
                      <span className="mt-[11px] h-px w-3 shrink-0 bg-violet-400" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              )}
            </GlowCard>
          </li>
        ))}
      </ol>
    </Section>
  )
}
