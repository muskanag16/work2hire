import { ArrowUpRight, BadgeCheck } from 'lucide-react'
import type { Certification } from '../../types/profile'
import { safeUrl } from '../../utils/text'
import GlowCard from '../common/GlowCard'
import Section from './Section'

export default function Certifications({ items, number }: { items: Certification[]; number: string }) {
  if (items.length === 0) return null

  return (
    <Section id="certifications" number={number} eyebrow="Certifications" title="Certifications">
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((cert, i) => {
          const href = safeUrl(cert.url)
          return (
            <GlowCard as="li" key={i} className="reveal flex items-center gap-5 p-6">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-amber-400/10 text-amber-300 ring-1 ring-amber-400/20">
                <BadgeCheck className="size-6" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold break-words text-white">{cert.name}</p>
                {(cert.issuer || cert.date) && (
                  <p className="mt-1 text-sm text-zinc-500">
                    {cert.issuer}
                    {cert.issuer && cert.date && <span className="mx-2 text-zinc-700">/</span>}
                    {cert.date && <span className="font-mono text-xs">{cert.date}</span>}
                  </p>
                )}
              </div>
              {href && (
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="grid size-10 shrink-0 place-items-center rounded-full border border-white/10 text-zinc-400 transition hover:bg-white/10 hover:text-white"
                  aria-label={`Open ${cert.name} credential`}
                >
                  <ArrowUpRight className="size-4" />
                </a>
              )}
            </GlowCard>
          )
        })}
      </ul>
    </Section>
  )
}
