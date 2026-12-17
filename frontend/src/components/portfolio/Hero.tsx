import { ArrowUpRight, Hand, Mail, MapPin } from 'lucide-react'
import type { Profile } from '../../types/profile'
import { safeUrl } from '../../utils/text'
import { LinkIcon } from '../common/BrandIcons'
import ProfileCard from './ProfileCard'

/**
 * The line under the name. Uses the resume's headline; if there isn't one,
 * falls back to the most recent role ("SDE Intern @ Acme"), which is still
 * real data from the resume.
 */
function subtitleOf(profile: Profile): string | null {
  if (profile.headline) return profile.headline
  const latest = profile.experience[0]
  if (latest?.role) return [latest.role, latest.organization].filter(Boolean).join(' @ ')
  return null
}

export default function Hero({ profile }: { profile: Profile }) {
  const { name, location, email, links } = profile
  const subtitle = subtitleOf(profile)

  // First word in white, the rest in gradient: "Riya" + "Kapoor".
  const [firstName, ...rest] = (name ?? 'Portfolio').split(' ')
  const lastName = rest.join(' ')

  return (
    <header className="relative pt-28 pb-16 sm:pt-36 sm:pb-24 print:pt-10">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div className="animate-fade-up min-w-0">
          {name && (
            <p className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] py-1.5 pr-4 pl-1.5 text-sm text-zinc-300">
              <span className="flex size-6 items-center justify-center rounded-full bg-linear-to-br from-violet-500 to-sky-500 text-white">
                <Hand className="size-3.5" />
              </span>
              Hello, I'm
            </p>
          )}

          <h1 className="mt-6 font-display text-[3.4rem] leading-[1.02] font-semibold tracking-tight break-words text-white sm:text-7xl lg:text-[5.2rem]">
            {firstName}
            {lastName && (
              <>
                {' '}
                <span className="text-gradient block pb-2">{lastName}</span>
              </>
            )}
          </h1>

          {subtitle && (
            <p className="mt-5 max-w-xl text-xl leading-relaxed text-zinc-300 sm:text-2xl">
              <span className="mr-2 text-violet-300">/</span>
              {subtitle}
            </p>
          )}

          {(location || email) && (
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-zinc-500">
              {location && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="size-4 text-zinc-600" />
                  {location}
                </span>
              )}
              {email && (
                <span className="flex min-w-0 items-center gap-1.5">
                  <Mail className="size-4 shrink-0 text-zinc-600" />
                  <span className="truncate">{email}</span>
                </span>
              )}
            </div>
          )}

          {(email || links.length > 0) && (
            <div className="mt-9 flex flex-wrap items-center gap-2.5">
              {email && (
                <a
                  href={`mailto:${email}`}
                  className="group inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink-950 shadow-lg shadow-violet-500/20 transition hover:bg-zinc-200"
                >
                  Get in touch
                  <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              )}
              {links.map((link) => {
                const href = safeUrl(link.url)
                if (!href) return null
                return (
                  <a
                    key={link.url}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    title={link.label}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-zinc-300 transition hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-white"
                  >
                    <LinkIcon label={link.label} className="size-4" />
                    {link.label}
                  </a>
                )
              })}
            </div>
          )}
        </div>

        <ProfileCard profile={profile} />
      </div>
    </header>
  )
}
