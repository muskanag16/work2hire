import { FileUp, LayoutTemplate, ScanText } from 'lucide-react'

const STEPS = [
  {
    icon: FileUp,
    title: 'Upload your PDF',
    text: 'The resume you already have. Any text-based PDF from Word, Google Docs or LaTeX works.',
  },
  {
    icon: ScanText,
    title: 'We read and organise it',
    text: 'The backend finds your contact details and sorts everything else into education, experience, projects and skills.',
  },
  {
    icon: LayoutTemplate,
    title: 'Get your portfolio',
    text: 'A responsive site is built from that data. Print it, save it as a PDF or show it off right away.',
  },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-10 px-5 py-24 sm:px-8">
      <p className="text-center font-mono text-xs tracking-widest text-violet-300 uppercase">How it works</p>
      <h2 className="mt-3 text-center font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
        Three steps. Zero forms.
      </h2>

      <ol className="relative mt-14 grid grid-cols-1 gap-5 md:grid-cols-3">
        {/* connecting line behind the step numbers (desktop only) */}
        <div aria-hidden="true" className="absolute top-7 right-[16%] left-[16%] hidden h-px bg-linear-to-r from-violet-500/0 via-violet-400/40 to-sky-400/0 md:block" />
        {STEPS.map(({ icon: Icon, title, text }, i) => (
          <li key={title} className="glass relative rounded-3xl p-7 text-center">
            <span className="relative mx-auto grid size-14 place-items-center rounded-2xl bg-ink-800 text-violet-200 ring-1 ring-white/10">
              <Icon className="size-6" />
              <span className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-linear-to-br from-violet-500 to-sky-500 font-mono text-[11px] font-medium text-white">
                {i + 1}
              </span>
            </span>
            <h3 className="mt-5 font-display text-xl font-semibold text-white">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
