import type { Profile } from '../../types/profile'

/** Big numbers counted from the parsed data. Nothing here is estimated. */
export default function Stats({ profile }: { profile: Profile }) {
  const skillCount = profile.skills.reduce((sum, g) => sum + g.items.length, 0)

  const stats = [
    { value: profile.experience.length, label: profile.experience.length === 1 ? 'Role' : 'Roles' },
    { value: profile.projects.length, label: profile.projects.length === 1 ? 'Project' : 'Projects' },
    { value: skillCount, label: skillCount === 1 ? 'Skill' : 'Skills' },
    { value: profile.certifications.length, label: profile.certifications.length === 1 ? 'Certification' : 'Certifications' },
    { value: profile.achievements.length, label: profile.achievements.length === 1 ? 'Award' : 'Awards' },
  ].filter((s) => s.value > 0)

  // One lonely number isn't worth a whole strip.
  if (stats.length < 2) return null

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <dl className="reveal glass grid grid-cols-2 divide-white/5 overflow-hidden rounded-3xl sm:flex sm:divide-x">
        {stats.map((stat) => (
          <div key={stat.label} className="flex-1 px-6 py-6 text-center sm:py-8">
            <dt className="sr-only">{stat.label}</dt>
            <dd className="font-display text-4xl font-semibold text-white sm:text-5xl">
              <span className="text-gradient">{stat.value}</span>
            </dd>
            <dd className="mt-1 font-mono text-xs tracking-wider text-zinc-500 uppercase">{stat.label}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
