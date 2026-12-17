import { ArrowUpRight } from 'lucide-react'
import type { Project } from '../../types/profile'
import { displayUrl, safeUrl } from '../../utils/text'
import GlowCard from '../common/GlowCard'
import Section from './Section'

export default function Projects({ items, number }: { items: Project[]; number: string }) {
  if (items.length === 0) return null

  // With an odd number of projects the first one goes full width, so the grid has no gap at the end.
  const featureFirst = items.length % 2 === 1

  return (
    <Section id="projects" number={number} eyebrow="Projects" title="Things I've built">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {items.map((project, i) => {
          const href = safeUrl(project.url)
          const wide = featureFirst && i === 0
          return (
            <GlowCard as="article" key={i} className={`reveal group flex flex-col p-7 sm:p-8 ${wide ? 'md:col-span-2' : ''}`}>
              <div className="flex items-start justify-between gap-4">
                <span className="font-display text-5xl font-semibold text-white/10 transition group-hover:text-white/20">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {href && (
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${project.name}`}
                    className="grid size-11 shrink-0 place-items-center rounded-full border border-white/10 bg-white/5 text-zinc-300 transition group-hover:border-violet-400/50 group-hover:bg-violet-500/15 group-hover:text-white"
                  >
                    <ArrowUpRight className="size-5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h3 className="font-display text-2xl font-semibold break-words text-white sm:text-3xl">{project.name}</h3>
                {project.duration && <span className="font-mono text-xs text-zinc-500">{project.duration}</span>}
              </div>

              {project.description && <p className="mt-3 leading-relaxed text-zinc-400">{project.description}</p>}

              {project.highlights.length > 0 && (
                <ul className={`mt-4 space-y-2 text-[15px] leading-relaxed text-zinc-400 ${wide ? 'md:columns-2 md:gap-10' : ''}`}>
                  {project.highlights.map((point, j) => (
                    <li key={j} className="flex gap-3 break-inside-avoid">
                      <span className="mt-[11px] h-px w-3 shrink-0 bg-sky-400" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* pushes tags and link to the bottom so cards in a row line up */}
              <div className="mt-auto pt-7">
                {project.technologies.length > 0 && (
                  <ul className="flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-xs text-zinc-300"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                )}
                {href && (
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-block max-w-full truncate font-mono text-xs text-violet-300 hover:text-violet-200 hover:underline"
                  >
                    {displayUrl(href)}
                  </a>
                )}
              </div>
            </GlowCard>
          )
        })}
      </div>
    </Section>
  )
}
