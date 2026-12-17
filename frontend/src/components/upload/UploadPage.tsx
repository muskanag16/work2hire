import { KeyRound, ShieldCheck, Sparkles, Zap } from 'lucide-react'
import Backdrop from '../common/Backdrop'
import Logo from '../common/Logo'
import Dropzone from './Dropzone'
import HowItWorks from './HowItWorks'
import PreviewIllustration from './PreviewIllustration'
import WhatWeExtract from './WhatWeExtract'

interface Props {
  file: File | null
  onFileChange: (file: File | null) => void
  onGenerate: () => void
  serverError: string | null
}

const PROMISES = [
  { icon: ShieldCheck, text: 'Never stored' },
  { icon: Zap, text: 'No sign-up' },
  { icon: KeyRound, text: 'No API keys' },
]

export default function UploadPage({ file, onFileChange, onGenerate, serverError }: Props) {
  return (
    <div className="relative isolate min-h-screen overflow-x-clip">
      <Backdrop />

      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Logo />
        <nav className="flex items-center gap-1 text-sm">
          <a href="#how-it-works" className="hidden rounded-full px-4 py-2 text-zinc-400 transition hover:text-white sm:block">
            How it works
          </a>
          <a href="#what-we-extract" className="hidden rounded-full px-4 py-2 text-zinc-400 transition hover:text-white sm:block">
            What we extract
          </a>
          <a
            href="#upload"
            className="rounded-full border border-white/10 bg-white/5 px-4 py-2 font-medium text-white transition hover:bg-white/10"
          >
            Get started
          </a>
        </nav>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-5 pt-12 text-center sm:px-8 sm:pt-20">
          <p className="animate-fade-up mx-auto inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-4 py-1.5 text-xs font-medium text-violet-200">
            <Sparkles className="size-3.5" />
            Resume in, portfolio out. In about ten seconds.
          </p>

          <h1
            className="animate-fade-up mx-auto mt-7 max-w-4xl font-display text-5xl leading-[1.02] font-semibold tracking-tight text-white sm:text-7xl"
            style={{ animationDelay: '80ms' }}
          >
            Turn your resume into a <span className="text-gradient">portfolio that stands out</span>
          </h1>

          <p
            className="animate-fade-up mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-zinc-400"
            style={{ animationDelay: '160ms' }}
          >
            Drop in your PDF. We read it, sort your experience, projects and skills into the right places, and turn
            it into a portfolio website you can share with recruiters. No typing required.
          </p>

          <div id="upload" className="animate-fade-up mx-auto mt-10 max-w-xl scroll-mt-24 text-left" style={{ animationDelay: '240ms' }}>
            <Dropzone file={file} onFileChange={onFileChange} onGenerate={onGenerate} serverError={serverError} />
            <ul className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-zinc-500">
              {PROMISES.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-1.5">
                  <Icon className="size-3.5 text-emerald-400" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <PreviewIllustration />
        <HowItWorks />
        <WhatWeExtract />

        <section className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
          <div className="glass relative overflow-hidden rounded-3xl px-6 py-14 text-center sm:px-12">
            <div aria-hidden="true" className="absolute inset-x-0 -top-24 mx-auto h-48 w-2/3 rounded-full bg-violet-600/30 blur-3xl" />
            <h2 className="relative font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Your resume already has the content.
              <br />
              <span className="text-gradient">Let it look the part.</span>
            </h2>
            <a
              href="#upload"
              className="relative mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink-950 transition hover:bg-zinc-200"
            >
              Upload your resume
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/5 py-8 text-center text-xs text-zinc-500">
        ResumeFolio · Built for the Work2Hire full stack assessment
      </footer>
    </div>
  )
}
