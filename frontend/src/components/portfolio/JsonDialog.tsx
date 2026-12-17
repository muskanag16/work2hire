import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'

interface Props {
  data: unknown
  onClose: () => void
}

/** Shows the raw API response. Handy for seeing exactly what the parser found. */
export default function JsonDialog({ data, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    ref.current?.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[min(48rem,calc(100%-2rem))] overflow-hidden rounded-3xl border border-white/10 bg-ink-900 p-0 text-zinc-300 shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div>
          <h2 className="font-display font-semibold text-white">Extracted data</h2>
          <p className="font-mono text-xs text-zinc-500">POST /api/resume/parse → 200</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full p-2 text-zinc-500 hover:bg-white/10 hover:text-white"
          aria-label="Close"
        >
          <X className="size-4" />
        </button>
      </div>
      <pre className="max-h-[70vh] overflow-auto bg-black/40 p-5 font-mono text-xs leading-relaxed text-emerald-200/90">
        {JSON.stringify(data, null, 2)}
      </pre>
    </dialog>
  )
}
