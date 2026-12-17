import type { ReactNode } from 'react'

interface Props {
  id: string
  number: string
  eyebrow: string
  title: ReactNode
  children: ReactNode
}

/** Shared wrapper so every portfolio section has the same spacing and heading style. */
export default function Section({ id, number, eyebrow, title, children }: Props) {
  return (
    <section id={id} className="scroll-mt-32 py-20 sm:py-28 print:py-10">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="reveal mb-12 sm:mb-16">
          <p className="flex items-center gap-3 font-mono text-xs tracking-wider text-zinc-500 uppercase">
            <span className="text-violet-300">{number}</span>
            <span className="h-px w-10 bg-linear-to-r from-violet-400/60 to-transparent" />
            {eyebrow}
          </p>
          <h2 className="mt-4 max-w-3xl font-display text-4xl leading-tight font-semibold tracking-tight text-white sm:text-5xl">
            {title}
          </h2>
        </div>
        {children}
      </div>
    </section>
  )
}
