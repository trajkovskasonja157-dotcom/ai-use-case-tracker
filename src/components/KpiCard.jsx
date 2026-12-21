// A headline number on the dashboard.
export default function KpiCard({ icon: Icon, label, value, note }) {
  return (
    <div className="flex flex-col rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky-soft">
          <Icon className="size-6 text-royal" />
        </div>
        <p className="min-w-0 text-sm leading-snug font-semibold break-words text-slate-600 sm:pt-0.5">
          {label}
        </p>
      </div>
      <p className="mt-3 text-3xl font-extrabold tracking-tight break-words sm:text-4xl">{value}</p>
      <p className="mt-1 text-sm text-slate-600">{note}</p>
    </div>
  )
}
