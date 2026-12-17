export default function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex size-9 items-center justify-center rounded-xl bg-linear-to-br from-violet-500 to-sky-400 font-display text-sm font-bold text-white shadow-lg shadow-violet-500/30">
        R<span className="text-white/70">F</span>
      </span>
      <span className="font-display text-lg font-semibold tracking-tight text-white">
        Resume<span className="text-gradient">Folio</span>
      </span>
    </div>
  )
}
