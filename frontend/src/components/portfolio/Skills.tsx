import type { SkillGroup } from '../../types/profile'
import GlowCard from '../common/GlowCard'
import Section from './Section'

export default function Skills({ groups, number }: { groups: SkillGroup[]; number: string }) {
  const nonEmpty = groups.filter((g) => g.items.length > 0)
  if (nonEmpty.length === 0) return null

  const allSkills = [...new Set(nonEmpty.flatMap((g) => g.items))]
  const categorised = nonEmpty.some((g) => g.category)

  return (
    <Section id="skills" number={number} eyebrow="Skills" title="What I work with">
      {/* Scrolling ribbon of every skill. Hidden when printing. */}
      {allSkills.length >= 6 && <Marquee items={allSkills} />}

      {categorised ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {nonEmpty.map((group, i) => (
            <GlowCard key={i} className="reveal p-7">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold text-white">{group.category ?? 'Other'}</h3>
                <span className="font-mono text-xs text-zinc-600">{group.items.length}</span>
              </div>
              <SkillTags items={group.items} />
            </GlowCard>
          ))}
        </div>
      ) : (
        <GlowCard className="reveal p-7">
          <SkillTags items={allSkills} />
        </GlowCard>
      )}
    </Section>
  )
}

function SkillTags({ items }: { items: string[] }) {
  return (
    <ul className="mt-5 flex flex-wrap gap-2 first:mt-0">
      {items.map((skill) => (
        <li
          key={skill}
          className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-sm text-zinc-200 transition hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-white"
        >
          {skill}
        </li>
      ))}
    </ul>
  )
}

function Marquee({ items }: { items: string[] }) {
  // Each row repeats its list 4 times and slides left by 50% (= 2 copies), so the
  // loop is seamless and there's always enough to fill wide screens.
  const rows = [items, [...items].reverse()]

  return (
    // left-1/2 + w-screen + -translate-x-1/2 breaks out of the content column so
    // the ribbon runs edge to edge and fades out at the screen edges.
    <div
      aria-hidden="true"
      className="mask-fade-x relative left-1/2 mb-14 w-screen -translate-x-1/2 space-y-4 overflow-hidden py-1 print:hidden"
    >
      {rows.map((row, r) => (
        <div
          key={r}
          className={`flex w-max gap-3 hover:[animation-play-state:paused] ${
            r === 0 ? 'animate-marquee' : 'animate-marquee-reverse'
          }`}
        >
          {[...row, ...row, ...row, ...row].map((skill, i) => (
            <span
              key={i}
              className="glass inline-flex items-center gap-2.5 rounded-full px-5 py-2.5 text-[15px] font-medium whitespace-nowrap text-zinc-200"
            >
              <span className="size-1.5 rounded-full bg-linear-to-br from-violet-400 to-sky-400" />
              {skill}
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}
