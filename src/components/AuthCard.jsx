import { LogoIcon } from './icons.jsx'

export default function AuthCard({ title, subtitle, children }) {
  return (
    <main className="flex flex-1 items-start justify-center bg-linear-to-b from-white via-sky-soft to-ice px-4 py-10 sm:items-center sm:py-12">
      <div className="w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
        <LogoIcon className="size-9 text-royal" />
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-2 text-slate-600">{subtitle}</p>}
        <div className="mt-6">{children}</div>
      </div>
    </main>
  )
}
