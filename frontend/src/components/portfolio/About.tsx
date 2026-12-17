import { GraduationCap, Mail, MapPin, Phone } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Profile } from '../../types/profile'
import GlowCard from '../common/GlowCard'
import Section from './Section'

export default function About({ profile, number }: { profile: Profile; number: string }) {
  if (!profile.summary) return null

  const study = profile.education[0]
  const facts: { icon: ReactNode; label: string; value: string }[] = []
  if (profile.location) facts.push({ icon: <MapPin className="size-4" />, label: 'Based in', value: profile.location })
  if (study?.institution)
    facts.push({ icon: <GraduationCap className="size-4" />, label: 'Studied at', value: study.institution })
  if (profile.email) facts.push({ icon: <Mail className="size-4" />, label: 'Email', value: profile.email })
  if (profile.phone) facts.push({ icon: <Phone className="size-4" />, label: 'Phone', value: profile.phone })

  return (
    <Section id="about" number={number} eyebrow="About me" title="A little about me">
      <div className={`grid grid-cols-1 gap-5 ${facts.length ? 'lg:grid-cols-[1.6fr_1fr]' : ''}`}>
        <GlowCard className="reveal p-8 sm:p-10">
          <p className="text-xl leading-relaxed text-zinc-200 sm:text-2xl sm:leading-relaxed">{profile.summary}</p>
        </GlowCard>

        {facts.length > 0 && (
          <GlowCard className="reveal p-8" as="div">
            <p className="font-mono text-xs tracking-wider text-zinc-500 uppercase">Quick facts</p>
            <dl className="mt-6 space-y-5">
              {facts.map((fact) => (
                <div key={fact.label} className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/5 text-violet-300 ring-1 ring-white/10">
                    {fact.icon}
                  </span>
                  <div className="min-w-0">
                    <dt className="text-xs text-zinc-500">{fact.label}</dt>
                    <dd className="truncate text-sm font-medium text-zinc-200" title={fact.value}>
                      {fact.value}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>
          </GlowCard>
        )}
      </div>
    </Section>
  )
}
