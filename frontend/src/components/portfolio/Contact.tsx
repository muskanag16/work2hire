import { ArrowUpRight, Check, Copy, MapPin, Phone } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import type { Profile } from '../../types/profile'
import { displayUrl, safeUrl } from '../../utils/text'
import { LinkIcon } from '../common/BrandIcons'

export default function Contact({ profile, number }: { profile: Profile; number: string }) {
  const { email, phone, location, links } = profile
  const safeLinks = links.filter((link) => safeUrl(link.url))
  if (!email && !phone && safeLinks.length === 0) return null

  return (
    <section id="contact" className="scroll-mt-32 py-20 sm:py-28 print:py-10">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="reveal relative overflow-hidden rounded-[36px] border border-white/10 bg-ink-900 px-6 py-14 sm:px-14 sm:py-20">
          {/* glows */}
          <div aria-hidden="true" className="absolute -top-32 -left-20 size-96 rounded-full bg-violet-600/30 blur-[100px]" />
          <div aria-hidden="true" className="absolute -right-20 -bottom-32 size-96 rounded-full bg-sky-500/20 blur-[100px]" />
          <div aria-hidden="true" className="bg-grid absolute inset-0 opacity-60" />

          <div className="relative">
            <p className="flex items-center gap-3 font-mono text-xs tracking-wider text-zinc-500 uppercase">
              <span className="text-violet-300">{number}</span>
              <span className="h-px w-10 bg-linear-to-r from-violet-400/60 to-transparent" />
              Contact
            </p>
            <h2 className="mt-4 max-w-3xl font-display text-5xl leading-[1.02] font-semibold tracking-tight text-white sm:text-7xl">
              Get in <span className="text-gradient">touch</span>
            </h2>

            {email && <EmailLink email={email} />}

            <div className="mt-12 flex flex-wrap gap-3">
              {phone && (
                <Pill href={`tel:${phone.replace(/[^\d+]/g, '')}`} icon={<Phone className="size-4" />} text={phone} />
              )}
              {safeLinks.map((link) => (
                <Pill
                  key={link.url}
                  href={link.url}
                  external
                  icon={<LinkIcon label={link.label} className="size-4" />}
                  text={displayUrl(link.url)}
                />
              ))}
              {location && <Pill icon={<MapPin className="size-4" />} text={location} />}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function EmailLink({ email }: { email: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard can be blocked (e.g. non-https); the mailto link still works.
    }
  }

  return (
    <div className="mt-10 flex flex-wrap items-center gap-4">
      <a
        href={`mailto:${email}`}
        className="group inline-flex max-w-full items-center gap-3 font-display text-2xl font-medium break-all text-zinc-100 sm:text-4xl"
      >
        <span className="bg-linear-to-r from-violet-400 to-sky-400 bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-500 group-hover:bg-[length:100%_2px]">
          {email}
        </span>
        <ArrowUpRight className="size-7 shrink-0 text-violet-300 transition group-hover:translate-x-1 group-hover:-translate-y-1" />
      </a>
      <button
        type="button"
        onClick={copy}
        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-zinc-300 transition hover:bg-white/10 hover:text-white print:hidden"
      >
        {copied ? <Check className="size-4 text-emerald-400" /> : <Copy className="size-4" />}
        {copied ? 'Copied' : 'Copy email'}
      </button>
    </div>
  )
}

interface PillProps {
  icon: ReactNode
  text: string
  href?: string
  external?: boolean
}

function Pill({ icon, text, href, external = false }: PillProps) {
  const className =
    'inline-flex max-w-full items-center gap-2.5 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-zinc-300'
  const content = (
    <>
      <span className="text-violet-300">{icon}</span>
      <span className="truncate">{text}</span>
    </>
  )
  if (!href) return <span className={className}>{content}</span>
  return (
    <a
      href={href}
      className={`${className} transition hover:border-white/25 hover:bg-white/10 hover:text-white`}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
    >
      {content}
    </a>
  )
}
