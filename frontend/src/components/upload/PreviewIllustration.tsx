/** A tilted browser window showing the shape of a generated portfolio. Grey bars, not a fake person, on purpose. */
export default function PreviewIllustration() {
  return (
    <section aria-hidden="true" className="mx-auto mt-20 max-w-5xl px-5 select-none sm:px-8">
      <div className="mask-fade-b [perspective:1400px]">
        <div className="origin-top rounded-2xl border border-white/10 bg-ink-900 shadow-2xl shadow-violet-950/50 [transform:rotateX(14deg)]">
          {/* window bar */}
          <div className="flex items-center gap-1.5 border-b border-white/5 px-4 py-3">
            <span className="size-2.5 rounded-full bg-rose-400/70" />
            <span className="size-2.5 rounded-full bg-amber-400/70" />
            <span className="size-2.5 rounded-full bg-emerald-400/70" />
            <span className="mx-auto h-5 w-56 rounded-md bg-white/5" />
          </div>

          <div className="relative overflow-hidden p-6 sm:p-10">
            <div className="absolute -top-20 right-0 size-72 rounded-full bg-violet-600/25 blur-3xl" />
            <div className="relative grid grid-cols-1 gap-8 md:grid-cols-[1.3fr_1fr]">
              <div>
                <div className="h-2.5 w-20 rounded bg-sky-300/40" />
                <div className="mt-4 h-10 w-4/5 rounded-lg bg-white/90" />
                <div className="mt-3 h-10 w-3/5 rounded-lg bg-linear-to-r from-violet-400 to-sky-300" />
                <div className="mt-5 h-3 w-2/3 rounded bg-white/20" />
                <div className="mt-7 flex gap-3">
                  <div className="h-9 w-28 rounded-full bg-white" />
                  <div className="h-9 w-24 rounded-full border border-white/15" />
                </div>
              </div>
              <div className="hidden rounded-xl border border-white/10 bg-black/30 p-4 md:block">
                {[['w-16', 'w-24'], ['w-12', 'w-32'], ['w-20', 'w-20'], ['w-14', 'w-28']].map(([a, b], i) => (
                  <div key={i} className="mt-2.5 flex gap-2 first:mt-0">
                    <span className={`h-2.5 ${a} rounded bg-violet-300/50`} />
                    <span className={`h-2.5 ${b} rounded bg-emerald-300/40`} />
                  </div>
                ))}
              </div>
            </div>

            <div className="relative mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="h-6 w-10 rounded bg-linear-to-r from-violet-300 to-sky-300 opacity-80" />
                  <div className="mt-2 h-2 w-16 rounded bg-white/15" />
                </div>
              ))}
            </div>

            <div className="relative mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[0, 1].map((i) => (
                <div key={i} className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
                  <div className="h-3 w-1/2 rounded bg-white/60" />
                  <div className="mt-3 h-2 w-full rounded bg-white/10" />
                  <div className="mt-2 h-2 w-4/5 rounded bg-white/10" />
                  <div className="mt-4 flex gap-1.5">
                    <span className="h-5 w-12 rounded-md bg-white/10" />
                    <span className="h-5 w-14 rounded-md bg-white/10" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <p className="-mt-6 text-center text-xs text-zinc-600">Illustration. Your portfolio is built from your own resume.</p>
    </section>
  )
}
