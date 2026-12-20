export default function FeatureCard({ icon: Icon, title, description }) {
  return (
    <li className="flex flex-col items-center rounded-2xl border border-line bg-white px-6 py-4 text-center shadow-card">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-sky-soft">
        <Icon className="size-10 text-royal" />
      </div>
      <h3 className="mt-3 text-xl font-bold tracking-tight">{title}</h3>
      <p className="mt-1 max-w-xs text-base text-balance leading-snug">{description}</p>
    </li>
  )
}
