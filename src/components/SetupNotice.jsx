// Shown only when the Supabase settings are missing, for example in a new
// local copy of the project without a .env file.
export default function SetupNotice() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-ice px-6 text-navy">
      <div className="max-w-lg rounded-2xl border border-line bg-white p-8 shadow-card">
        <h1 className="text-2xl font-bold">Supabase is not configured</h1>
        <p className="mt-3">
          Copy <code>.env.example</code> to <code>.env</code>, add the Supabase project URL and
          public client key, and restart the development server.
        </p>
      </div>
    </main>
  )
}
