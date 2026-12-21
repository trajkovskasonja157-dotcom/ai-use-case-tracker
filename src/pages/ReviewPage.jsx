import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import EmptyState from '../components/EmptyState.jsx'
import FormAlert from '../components/FormAlert.jsx'
import { ClipboardCheckIcon, FunnelIcon } from '../components/icons.jsx'
import ReviewCard from '../components/ReviewCard.jsx'
import ReviewFilters from '../components/ReviewFilters.jsx'
import { fetchDepartments } from '../lib/departments.js'
import { pluralize } from '../lib/format.js'
import { isUuid, listAllUseCases, STATUSES } from '../lib/useCases.js'

// Manager review of every use case. ManagerRoute keeps employees out, and the
// database returns all use cases only to managers.
export default function ReviewPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [attempt, setAttempt] = useState(0)
  const [departments, setDepartments] = useState({ attempt: -1, items: [], error: null })
  const [result, setResult] = useState({ key: '', items: [], error: null })

  // The filters live in the address, so they survive a refresh. Unknown values
  // are ignored.
  const statusParam = searchParams.get('status') ?? ''
  const departmentParam = searchParams.get('department') ?? ''
  const departmentsLoaded = departments.attempt === attempt && !departments.error
  const status = STATUSES.includes(statusParam) ? statusParam : ''
  const departmentId =
    isUuid(departmentParam) &&
    (!departmentsLoaded || departments.items.some((item) => item.id === departmentParam))
      ? departmentParam
      : ''
  const hasFilters = Boolean(status || departmentId)
  const key = `${departmentId}|${status}|${attempt}`

  useEffect(() => {
    let ignore = false
    fetchDepartments().then(({ data, error }) => {
      if (!ignore) setDepartments({ attempt, items: data ?? [], error })
    })
    return () => {
      ignore = true
    }
  }, [attempt])

  useEffect(() => {
    let ignore = false
    listAllUseCases({ departmentId, status }).then(({ data, error }) => {
      if (!ignore) setResult({ key, items: data ?? [], error })
    })
    return () => {
      ignore = true
    }
  }, [departmentId, status, key])

  const isLoading = result.key !== key || departments.attempt !== attempt
  const loadError = !isLoading && (result.error || departments.error)

  function changeFilter(name, value) {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(name, value)
    else next.delete(name)
    setSearchParams(next, { replace: true })
  }

  function clearFilters() {
    setSearchParams({}, { replace: true })
  }

  function replaceItem(saved) {
    setResult((current) => ({
      ...current,
      items: current.items.map((item) => (item.id === saved.id ? saved : item)),
    }))
  }

  let content
  if (isLoading) {
    content = (
      <div role="status" className="space-y-4">
        <span className="sr-only">Loading use cases…</span>
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            aria-hidden="true"
            className="h-72 animate-pulse rounded-2xl border border-line bg-white"
          />
        ))}
      </div>
    )
  } else if (loadError) {
    content = (
      <div className="space-y-4">
        <FormAlert>We could not load the use cases. Check your connection and try again.</FormAlert>
        <button type="button" onClick={() => setAttempt(attempt + 1)} className="button-secondary">
          Try again
        </button>
      </div>
    )
  } else if (result.items.length === 0 && hasFilters) {
    content = (
      <EmptyState
        icon={FunnelIcon}
        title="No use cases match these filters."
        action={
          <button type="button" onClick={clearFilters} className="button-secondary">
            Clear filters
          </button>
        }
      >
        Choose another department or status, or clear the filters to see every use case.
      </EmptyState>
    )
  } else if (result.items.length === 0) {
    content = (
      <EmptyState icon={ClipboardCheckIcon} title="No use cases have been logged yet.">
        When employees log how they use AI, their use cases appear here for review.
      </EmptyState>
    )
  } else {
    content = (
      <ul className="space-y-4">
        {result.items.map((useCase) => (
          <li key={useCase.id}>
            <ReviewCard useCase={useCase} onSaved={replaceItem} />
          </li>
        ))}
      </ul>
    )
  }

  const count = hasFilters
    ? `${pluralize(result.items.length, 'use case')} ${result.items.length === 1 ? 'matches' : 'match'} the filters`
    : pluralize(result.items.length, 'use case')

  return (
    <main className="flex-1">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-10">
        <h1 className="text-3xl font-extrabold tracking-tight lg:text-4xl">Review use cases</h1>
        <p className="mt-1 text-slate-600">
          {!isLoading && !loadError && result.items.length > 0
            ? `${count} · newest first`
            : 'Set the status and add comments for every use case.'}
        </p>

        <div className="mt-6">
          <ReviewFilters
            departments={departments.items}
            departmentId={departmentId}
            status={status}
            onChange={changeFilter}
            onClear={clearFilters}
          />
        </div>

        <div className="mt-6">{content}</div>
      </div>
    </main>
  )
}
