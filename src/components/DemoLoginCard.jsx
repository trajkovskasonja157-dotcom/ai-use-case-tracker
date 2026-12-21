import { UserIcon } from './icons.jsx'

// Shows the public demo manager login so that evaluators can sign in.
// The button only fills in the form; the user still presses Sign in.
export default function DemoLoginCard({ login, onUse }) {
  return (
    <section
      aria-labelledby="demo-login-heading"
      className="mt-6 rounded-xl border border-line bg-ice p-4 sm:p-5"
    >
      <h2 id="demo-login-heading" className="flex items-center gap-2 font-bold">
        <UserIcon className="size-5 shrink-0 text-royal" />
        Demo manager access
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        For evaluation. These details are public, so all data in this demo is fictional.
      </p>

      <dl className="mt-4 space-y-3 text-sm">
        {[
          ['Email', login.email],
          ['Password', login.password],
        ].map(([label, value]) => (
          <div key={label} className="sm:grid sm:grid-cols-[5.5rem_1fr] sm:gap-x-3">
            <dt className="font-semibold">{label}</dt>
            <dd className="mt-0.5 font-mono break-all text-navy select-all sm:mt-0">{value}</dd>
          </div>
        ))}
      </dl>

      <button type="button" onClick={onUse} className="button-secondary mt-4 w-full">
        Use demo manager login
      </button>
    </section>
  )
}
