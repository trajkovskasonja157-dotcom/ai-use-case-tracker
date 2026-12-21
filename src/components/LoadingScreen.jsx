export default function LoadingScreen() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div role="status" className="flex items-center gap-3 text-lg">
        <span
          aria-hidden="true"
          className="size-6 animate-spin rounded-full border-3 border-sky-soft border-t-royal"
        />
        Loading…
      </div>
    </main>
  )
}
