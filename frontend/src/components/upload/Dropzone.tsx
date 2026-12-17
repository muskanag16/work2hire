import { ArrowRight, CircleAlert, FileText, UploadCloud, X } from 'lucide-react'
import { useRef, useState, type DragEvent } from 'react'
import { MAX_FILE_MB, formatFileSize, validateResumeFile } from '../../utils/validateFile'

interface Props {
  file: File | null
  onFileChange: (file: File | null) => void
  onGenerate: () => void
  serverError: string | null
}

export default function Dropzone({ file, onFileChange, onGenerate, serverError }: Props) {
  const [dragging, setDragging] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  function pick(candidate: File | undefined) {
    if (!candidate) return
    const problem = validateResumeFile(candidate)
    setLocalError(problem)
    onFileChange(problem ? null : candidate)
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault()
    setDragging(false)
    pick(e.dataTransfer.files[0])
  }

  function removeFile() {
    onFileChange(null)
    setLocalError(null)
    // Reset the input so picking the same file again still fires onChange.
    if (inputRef.current) inputRef.current.value = ''
  }

  const error = localError ?? serverError

  return (
    // The 1px padding + rotating conic background draws the animated border.
    <div className="relative rounded-[28px] p-px">
      <div aria-hidden="true" className="border-spin absolute inset-0 rounded-[28px] opacity-70" />
      <div className="relative rounded-[27px] bg-ink-900/95 p-4 shadow-2xl shadow-violet-950/40 backdrop-blur-xl sm:p-5">
        {!file ? (
          <label
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`group flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-10 text-center transition-all focus-within:ring-2 focus-within:ring-violet-400 ${
              dragging
                ? 'scale-[1.01] border-violet-400 bg-violet-500/10'
                : 'border-white/15 bg-white/[0.02] hover:border-violet-400/50 hover:bg-white/[0.04]'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf,.pdf"
              className="sr-only"
              onChange={(e) => pick(e.target.files?.[0])}
            />
            <span className="mb-4 grid size-14 place-items-center rounded-2xl bg-linear-to-br from-violet-500/20 to-sky-400/20 text-violet-200 ring-1 ring-white/10 transition group-hover:scale-105">
              <UploadCloud className="size-7" />
            </span>
            <span className="font-medium text-white">
              {dragging ? 'Drop your resume here' : 'Drag & drop your resume here'}
            </span>
            <span className="mt-1 text-sm text-zinc-400">
              or <span className="font-medium text-violet-300 underline-offset-4 group-hover:underline">browse files</span>
            </span>
            <span className="mt-5 font-mono text-[11px] tracking-wide text-zinc-500">
              PDF · up to {MAX_FILE_MB} MB · text-based, not scanned
            </span>
          </label>
        ) : (
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-rose-500/15 text-rose-300">
              <FileText className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white" title={file.name}>
                {file.name}
              </p>
              <p className="font-mono text-xs text-zinc-500">{formatFileSize(file.size)} · PDF · ready</p>
            </div>
            <button
              type="button"
              onClick={removeFile}
              className="rounded-lg p-2 text-zinc-500 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Remove file"
            >
              <X className="size-4" />
            </button>
          </div>
        )}

        {error && (
          <p role="alert" className="mt-3 flex items-start gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2.5 text-sm text-rose-200">
            <CircleAlert className="mt-0.5 size-4 shrink-0" />
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={onGenerate}
          disabled={!file}
          className="group mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-violet-500 to-sky-500 px-5 py-3.5 font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 disabled:cursor-not-allowed disabled:from-white/5 disabled:to-white/5 disabled:text-zinc-500 disabled:shadow-none"
        >
          Generate portfolio
          <ArrowRight className="size-4 transition group-enabled:group-hover:translate-x-0.5" />
        </button>
      </div>
    </div>
  )
}
