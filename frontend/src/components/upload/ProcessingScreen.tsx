import { Check, LoaderCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import Backdrop from '../common/Backdrop'
import Logo from '../common/Logo'

// The backend does all of this in one request, so we can't report real
// progress. We step through the stages on a timer to show something is
// happening, and the last step keeps spinning until the response arrives.
const STEPS = ['Uploading your resume', 'Extracting text from the PDF', 'Finding sections and details', 'Building your portfolio']
const STEP_MS = 700

interface Props {
  fileName: string
  onCancel: () => void
}

export default function ProcessingScreen({ fileName, onCancel }: Props) {
  const [step, setStep] = useState(0)
  const [slow, setSlow] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), STEP_MS)
    const slowTimer = setTimeout(() => setSlow(true), 8000)
    return () => {
      clearInterval(timer)
      clearTimeout(slowTimer)
    }
  }, [])

  return (
    <div className="relative isolate flex min-h-screen flex-col overflow-hidden">
      <Backdrop />
      <header className="mx-auto w-full max-w-6xl px-5 py-5 sm:px-8">
        <Logo />
      </header>

      <main className="flex flex-1 items-center justify-center px-5 pb-20">
        <div role="status" aria-live="polite" className="animate-fade-up glass w-full max-w-md rounded-3xl p-7 sm:p-8">
          <ScanningDocument />

          <p className="mt-7 text-center font-display text-2xl font-semibold text-white">Creating your portfolio</p>
          <p className="mt-1 truncate text-center font-mono text-xs text-zinc-500" title={fileName}>
            {fileName}
          </p>

          <ol className="mt-7 space-y-3.5">
            {STEPS.map((label, i) => (
              <li key={label} className="flex items-center gap-3 text-sm">
                {i < step ? (
                  <span className="grid size-5 place-items-center rounded-full bg-emerald-400 text-ink-950">
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                ) : i === step ? (
                  <LoaderCircle className="size-5 animate-spin text-violet-300" />
                ) : (
                  <span className="size-5 rounded-full border border-white/15" />
                )}
                <span className={i <= step ? 'text-zinc-200' : 'text-zinc-600'}>{label}</span>
              </li>
            ))}
          </ol>

          {slow && (
            <p className="mt-6 rounded-xl border border-amber-400/20 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
              This is taking longer than usual. Large PDFs can take a little while.
            </p>
          )}

          <button
            type="button"
            onClick={onCancel}
            className="mt-7 w-full rounded-2xl border border-white/10 px-4 py-3 text-sm font-medium text-zinc-300 transition hover:bg-white/5 hover:text-white"
          >
            Cancel
          </button>
        </div>
      </main>
    </div>
  )
}

/** A little page with a glowing line sweeping over it. */
function ScanningDocument() {
  return (
    <div aria-hidden="true" className="relative mx-auto h-36 w-28 overflow-hidden rounded-xl border border-white/10 bg-ink-800 p-3.5">
      <div className="h-2 w-2/3 rounded bg-white/50" />
      <div className="mt-1.5 h-1.5 w-1/2 rounded bg-white/20" />
      {[0, 1, 2].map((block) => (
        <div key={block} className="mt-3.5 space-y-1.5">
          <div className="h-1.5 w-1/3 rounded bg-violet-300/50" />
          <div className="h-1.5 w-full rounded bg-white/10" />
          <div className="h-1.5 w-4/5 rounded bg-white/10" />
        </div>
      ))}
      <div className="animate-scan absolute inset-x-0 h-8 -translate-y-1/2 bg-linear-to-b from-transparent via-sky-400/25 to-transparent">
        <div className="absolute inset-x-0 top-1/2 h-px bg-sky-300 shadow-[0_0_12px_2px_rgba(56,189,248,0.7)]" />
      </div>
    </div>
  )
}
