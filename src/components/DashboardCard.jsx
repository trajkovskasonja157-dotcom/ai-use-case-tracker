// A dashboard section: heading, what is counted, and the content.
export default function DashboardCard({ id, title, description, className = '', children }) {
  return (
    <section
      aria-labelledby={`${id}-heading`}
      className={`rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6 ${className}`}
    >
      <h2 id={`${id}-heading`} className="text-lg font-bold">
        {title}
      </h2>
      <p className="mt-0.5 text-sm text-slate-600">{description}</p>
      <div className="mt-5">{children}</div>
    </section>
  )
}
