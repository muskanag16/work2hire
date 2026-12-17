import { ArrowLeft, Braces, CircleCheck, Printer } from 'lucide-react'
import { useState } from 'react'
import type { ParseResult } from '../../types/profile'
import JsonDialog from './JsonDialog'

interface Props {
  result: ParseResult
  fileName: string
  onStartOver: () => void
}

/** The app's controls above the generated portfolio. Hidden when printing. */
export default function PortfolioToolbar({ result, fileName, onStartOver }: Props) {
  const [showJson, setShowJson] = useState(false)
  const sectionCount = result.meta.sections_found.length

  return (
    <>
      <div className="sticky top-0 z-40 border-b border-white/5 bg-ink-950/80 backdrop-blur-xl print:hidden">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-3 sm:px-8">
          <button type="button" onClick={onStartOver} className={buttonClass}>
            <ArrowLeft className="size-4" />
            <span className="hidden sm:inline">Upload another</span>
          </button>

          <p className="flex min-w-0 flex-1 items-center gap-1.5 text-xs text-zinc-500 sm:text-sm">
            <CircleCheck className="size-4 shrink-0 text-emerald-400" />
            <span className="truncate">
              Generated from <span className="font-medium text-zinc-300">{fileName}</span>
              <span className="hidden md:inline">
                {' '}
                · {sectionCount} section{sectionCount === 1 ? '' : 's'} found
              </span>
            </span>
          </p>

          <button type="button" onClick={() => setShowJson(true)} className={buttonClass}>
            <Braces className="size-4" />
            <span className="hidden sm:inline">Extracted data</span>
          </button>
          <button type="button" onClick={() => window.print()} className={primaryButtonClass}>
            <Printer className="size-4" />
            <span className="hidden sm:inline">Print / Save PDF</span>
          </button>
        </div>
      </div>

      {showJson && <JsonDialog data={result} onClose={() => setShowJson(false)} />}
    </>
  )
}

const baseButton = 'inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium transition'
const buttonClass = `${baseButton} border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white`
const primaryButtonClass = `${baseButton} bg-white text-ink-950 hover:bg-zinc-200`
