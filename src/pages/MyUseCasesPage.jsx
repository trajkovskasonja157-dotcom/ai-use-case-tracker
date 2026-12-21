import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import EmptyState from '../components/EmptyState.jsx'
import FormAlert from '../components/FormAlert.jsx'
import { DocumentPencilIcon } from '../components/icons.jsx'
import UseCaseCard from '../components/UseCaseCard.jsx'
import { useAuth } from '../context/authContext.js'
import { pluralize } from '../lib/format.js'
import { deleteUseCase, listMyUseCases, errorMessageForUseCase } from '../lib/useCases.js'

export default function MyUseCasesPage() {
  const { user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState({ attempt: -1, items: [], error: null })
  const [notice, setNotice] = useState(location.state?.notice ?? '')
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleteState, setDeleteState] = useState({ isBusy: false, error: '' })

  // Show the message from the form page once, not again after a refresh.
  useEffect(() => {
    if (location.state?.notice) navigate('.', { replace: true, state: null })
  }, [location.state, navigate])

  useEffect(() => {
    let ignore = false
    listMyUseCases(user.id).then(({ data, error }) => {
      if (!ignore) setResult({ attempt, items: data ?? [], error })
    })
    return () => {
      ignore = true
    }
  }, [user.id, attempt])

  const isLoading = result.attempt !== attempt
  const hasItems = !isLoading && !result.error && result.items.length > 0

  async function confirmDelete() {
    setDeleteState({ isBusy: true, error: '' })
    const { error } = await deleteUseCase(pendingDelete.id)
    if (error) {
      setDeleteState({ isBusy: false, error: errorMessageForUseCase(error) })
      return
    }
    setResult({ ...result, items: result.items.filter((item) => item.id !== pendingDelete.id) })
    setPendingDelete(null)
    setDeleteState({ isBusy: false, error: '' })
    setNotice('Use case deleted.')
  }

  function cancelDelete() {
    setPendingDelete(null)
    setDeleteState({ isBusy: false, error: '' })
  }

  const newButton = (
    <Link to="/app/new" className="button-primary gap-2">
      <span aria-hidden="true" className="text-xl leading-none">
        +
      </span>
      Log a use case
    </Link>
  )

  let content
  if (isLoading) {
    content = (
      <div role="status" className="space-y-4">
        <span className="sr-only">Loading your use cases…</span>
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            aria-hidden="true"
            className="h-44 animate-pulse rounded-2xl border border-line bg-white"
          />
        ))}
      </div>
    )
  } else if (result.error) {
    content = (
      <div className="space-y-4">
        <FormAlert>We could not load your use cases. Check your connection and try again.</FormAlert>
        <button type="button" onClick={() => setAttempt(attempt + 1)} className="button-secondary">
          Try again
        </button>
      </div>
    )
  } else if (result.items.length === 0) {
    content = (
      <EmptyState
        icon={DocumentPencilIcon}
        title="You have not logged any use cases yet."
        action={newButton}
      >
        Describe how AI helps you in your daily work and estimate the hours it saves each week.
      </EmptyState>
    )
  } else {
    content = (
      <ul className="space-y-4">
        {result.items.map((useCase) => (
          <li key={useCase.id}>
            <UseCaseCard useCase={useCase} onDelete={setPendingDelete} />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <main className="flex-1">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight lg:text-4xl">My use cases</h1>
            {hasItems && (
              <p className="mt-1 text-slate-600">
                {pluralize(result.items.length, 'use case')} · newest first
              </p>
            )}
          </div>
          {hasItems && newButton}
        </div>

        <div role="status" className="mt-6 empty:hidden">
          {notice && (
            <p className="rounded-lg border border-status-in-use-dot/40 bg-status-in-use px-4 py-3 font-medium text-status-in-use-text">
              {notice}
            </p>
          )}
        </div>

        <div className="mt-6">{content}</div>
      </div>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this use case?"
        confirmLabel="Delete"
        busyLabel="Deleting…"
        isBusy={deleteState.isBusy}
        error={deleteState.error}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      >
        <p>
          <strong className="break-words">“{pendingDelete?.title}”</strong> will be permanently
          deleted. This cannot be undone.
        </p>
      </ConfirmDialog>
    </main>
  )
}
