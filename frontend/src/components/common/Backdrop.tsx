/** Grid + soft coloured glows behind the page. Purely decorative. */
export default function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="bg-grid absolute inset-0 h-[900px]" />
      <div className="absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-violet-600/20 blur-[120px]" />
      <div className="absolute top-40 -right-40 h-[420px] w-[420px] rounded-full bg-sky-500/10 blur-[110px]" />
      <div className="absolute top-[60%] -left-40 h-[420px] w-[420px] rounded-full bg-indigo-600/10 blur-[120px]" />
    </div>
  )
}
