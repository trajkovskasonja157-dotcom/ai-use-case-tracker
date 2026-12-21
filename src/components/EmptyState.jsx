export default function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-white px-6 py-12 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-sky-soft">
        <Icon className="size-10 text-royal" />
      </div>
      <h2 className="mt-4 text-xl font-bold">{title}</h2>
      <p className="mt-2 max-w-md text-slate-600">{children}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
