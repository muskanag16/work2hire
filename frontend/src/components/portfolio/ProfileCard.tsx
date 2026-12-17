import { CircleCheck } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Profile } from '../../types/profile'

/**
 * A code-editor style card that shows the person's key facts as JSON.
 * Only fields that exist in the resume are listed.
 */
export default function ProfileCard({ profile }: { profile: Profile }) {
  const topSkills = profile.skills.flatMap((g) => g.items).slice(0, 6)
  const latestRole = profile.experience[0]
  const latestStudy = profile.education[0]

  const rows: [string, string | string[]][] = []
  if (profile.name) rows.push(['name', profile.name])
  if (profile.headline) rows.push(['role', profile.headline])
  if (latestRole?.organization) rows.push(['recentlyAt', latestRole.organization])
  if (latestStudy?.institution) rows.push(['studied', latestStudy.institution])
  if (profile.location) rows.push(['basedIn', profile.location])
  if (topSkills.length) rows.push(['stack', topSkills])

  if (rows.length < 2) return null

  return (
    <div className="animate-fade-up relative hidden min-w-0 md:block" style={{ animationDelay: '150ms' }}>
      <div aria-hidden="true" className="absolute -inset-8 rounded-[48px] bg-linear-to-br from-violet-600/30 via-indigo-600/10 to-sky-500/20 blur-3xl" />

      <div className="animate-float relative overflow-hidden rounded-3xl border border-white/10 bg-ink-900/90 shadow-2xl shadow-black/60 backdrop-blur-xl">
        {/* title bar with a tab */}
        <div className="flex items-center gap-4 border-b border-white/5 bg-black/20 px-4">
          <div className="flex gap-1.5 py-3.5">
            <span className="size-3 rounded-full bg-[#ff5f57]" />
            <span className="size-3 rounded-full bg-[#febc2e]" />
            <span className="size-3 rounded-full bg-[#28c840]" />
          </div>
          <div className="-mb-px flex items-center gap-2 self-stretch border-x border-white/5 border-b-2 border-b-violet-400 bg-ink-900/90 px-4 font-mono text-xs text-zinc-300">
            <span className="text-amber-300">{'{}'}</span>
            profile.json
          </div>
        </div>

        {/* code: each line carries its own number, so wrapped values stay aligned */}
        <div className="relative py-5 font-mono text-[13px] leading-7 text-zinc-400">
          <div aria-hidden="true" className="absolute inset-y-0 left-0 w-11 border-r border-white/5" />
          <CodeLine n={1}>
            <span className="text-zinc-500">{'{'}</span>
          </CodeLine>
          {rows.map(([key, value], i) => (
            <CodeLine key={key} n={i + 2} indent>
              <span className="text-sky-300">"{key}"</span>
              <span className="text-zinc-500">: </span>
              {Array.isArray(value) ? (
                <>
                  <span className="text-zinc-500">[</span>
                  {value.map((item, j) => (
                    <span key={item}>
                      <span className="text-amber-200">"{item}"</span>
                      {j < value.length - 1 && <span className="text-zinc-500">, </span>}
                    </span>
                  ))}
                  <span className="text-zinc-500">]</span>
                </>
              ) : (
                <span className="text-emerald-300">"{value}"</span>
              )}
              {i < rows.length - 1 && <span className="text-zinc-500">,</span>}
            </CodeLine>
          ))}
          <CodeLine n={rows.length + 2}>
            <span className="text-zinc-500">{'}'}</span>
            <span className="ml-1 inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-violet-400/80" />
          </CodeLine>
        </div>

        {/* status bar */}
        <div className="flex items-center justify-between border-t border-white/5 bg-black/20 px-4 py-2 font-mono text-[11px] text-zinc-500">
          <span className="flex items-center gap-1.5">
            <CircleCheck className="size-3.5 text-emerald-400" />
            parsed from resume
          </span>
          <span>JSON · UTF-8</span>
        </div>
      </div>
    </div>
  )
}

function CodeLine({ n, indent = false, children }: { n: number; indent?: boolean; children: ReactNode }) {
  return (
    <div className="flex">
      <span aria-hidden="true" className="w-11 shrink-0 pr-3 text-right text-zinc-700 select-none">
        {n}
      </span>
      <div className={`min-w-0 flex-1 pr-5 [overflow-wrap:anywhere] ${indent ? 'pl-9' : 'pl-4'}`}>{children}</div>
    </div>
  )
}
