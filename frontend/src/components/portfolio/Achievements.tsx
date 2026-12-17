import { Trophy } from 'lucide-react'
import GlowCard from '../common/GlowCard'
import Section from './Section'

export default function Achievements({ items, number }: { items: string[]; number: string }) {
  if (items.length === 0) return null

  return (
    <Section id="achievements" number={number} eyebrow="Achievements" title="Highlights & awards">
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((text, i) => (
          <GlowCard as="li" key={i} className="reveal flex items-start gap-5 p-6 sm:p-7">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-fuchsia-400/10 text-fuchsia-300 ring-1 ring-fuchsia-400/20">
              <Trophy className="size-5" />
            </span>
            <p className="self-center leading-relaxed text-zinc-200">{text}</p>
          </GlowCard>
        ))}
      </ul>
    </Section>
  )
}
