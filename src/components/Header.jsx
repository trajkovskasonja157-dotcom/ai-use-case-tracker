import { LogoIcon } from './icons.jsx'

export default function Header() {
  return (
    <header className="border-b border-line bg-white">
      {/* The Sign in and Create account buttons go on the right in the feature/auth phase. */}
      <div className="mx-auto flex min-h-18 max-w-384 items-center justify-between gap-4 px-6 py-3 lg:px-12">
        <div className="flex items-center gap-3">
          <LogoIcon className="size-9 shrink-0 text-royal" />
          <span className="text-xl font-bold tracking-tight sm:text-2xl">
            AI Use-Case Tracker
          </span>
        </div>
      </div>
    </header>
  )
}
