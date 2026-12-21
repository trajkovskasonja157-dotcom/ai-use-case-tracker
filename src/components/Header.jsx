import { Link, NavLink } from 'react-router'
import { useAuth } from '../context/authContext.js'
import { LogoIcon } from './icons.jsx'

const ROLE_LABELS = { employee: 'Employee', manager: 'Manager' }

function navLinkClass({ isActive }) {
  return `rounded-lg px-2.5 py-2 font-semibold whitespace-nowrap sm:px-3 ${isActive ? 'bg-sky-soft text-royal' : 'hover:text-royal'}`
}

export default function Header() {
  const { session, profile, isLoading, isManager, signOut } = useAuth()
  const isLoggedIn = Boolean(session && profile)

  let actions = null
  if (isLoggedIn) {
    actions = (
      <>
        <p className="hidden text-right leading-tight md:block">
          <span className="block font-semibold">{profile.full_name}</span>
          <span className="text-sm text-slate-600">{ROLE_LABELS[profile.role]}</span>
        </p>
        <button type="button" onClick={signOut} className="button-secondary whitespace-nowrap">
          Sign out
        </button>
      </>
    )
  } else if (!session && !isLoading) {
    actions = (
      <>
        <Link to="/login" className="px-2 py-2 font-semibold hover:text-royal">
          Sign in
        </Link>
        <Link to="/signup" className="button-primary">
          Create account
        </Link>
      </>
    )
  }

  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex min-h-18 max-w-384 flex-wrap items-center gap-x-6 gap-y-2 px-6 py-3 lg:px-12">
        <Link to="/" className="flex items-center gap-3">
          <LogoIcon className="size-9 shrink-0 text-royal" />
          <span className="text-xl font-bold tracking-tight sm:text-2xl">AI Use-Case Tracker</span>
        </Link>
        <div className="flex grow flex-wrap items-center justify-between gap-x-2 gap-y-2 sm:gap-4">
          {isLoggedIn ? (
            <nav aria-label="Main" className="-ml-2.5 flex gap-0.5 sm:ml-0 sm:gap-1">
              <NavLink to="/app" end className={navLinkClass}>
                My use cases
              </NavLink>
              {isManager && (
                <>
                  <NavLink to="/app/review" className={navLinkClass}>
                    Review
                  </NavLink>
                  <NavLink to="/app/dashboard" className={navLinkClass}>
                    Dashboard
                  </NavLink>
                </>
              )}
            </nav>
          ) : (
            <span />
          )}
          {actions && <div className="ml-auto flex items-center gap-2 sm:gap-4">{actions}</div>}
        </div>
      </div>
    </header>
  )
}
