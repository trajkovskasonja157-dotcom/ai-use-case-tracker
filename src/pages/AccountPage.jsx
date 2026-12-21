import { useAuth } from '../context/authContext.js'

const ROLE_LABELS = { employee: 'Employee', manager: 'Manager' }

// Temporary page for logged-in users. It becomes "My Use Cases" in the next phase.
export default function AccountPage() {
  const { user, profile } = useAuth()

  const details = [
    ['Email', user.email],
    ['Department', profile.department?.name ?? 'Unknown'],
    ['Role', ROLE_LABELS[profile.role] ?? profile.role],
  ]

  return (
    <main className="flex-1 bg-linear-to-b from-white via-sky-soft to-ice">
      <div className="mx-auto max-w-384 px-6 py-10 lg:px-12">
        <h1 className="text-3xl font-extrabold tracking-tight lg:text-4xl">My account</h1>
        <p className="mt-2 text-lg">Welcome, {profile.full_name}.</p>

        <section className="mt-6 max-w-xl rounded-2xl border border-line bg-white p-6 shadow-card">
          <h2 className="text-xl font-bold">Account details</h2>
          <dl className="mt-4 divide-y divide-line">
            {details.map(([label, value]) => (
              <div key={label} className="flex flex-col gap-1 py-3 sm:flex-row sm:gap-6">
                <dt className="font-semibold sm:w-32">{label}</dt>
                <dd className="break-words text-slate-700">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </main>
  )
}
