import { useState } from 'react'
import { describedBy } from '../lib/a11y.js'
import { formatDate, formatHours } from '../lib/format.js'
import { errorMessageForUseCase, saveReview, STATUSES } from '../lib/useCases.js'
import FormAlert from './FormAlert.jsx'
import FormField from './FormField.jsx'
import ProblemText from './ProblemText.jsx'
import StatusBadge from './StatusBadge.jsx'
import { UserIcon } from './icons.jsx'

// A whitespace-only comment counts as no comment.
function cleanComment(text) {
  const trimmed = text.trim()
  return trimmed === '' ? null : trimmed
}

// One use case on the Review page. The manager can change only the status and
// the manager comment, and saves each card with its own button.
export default function ReviewCard({ useCase, onSaved }) {
  const [status, setStatus] = useState(useCase.status)
  const [comment, setComment] = useState(useCase.manager_comment ?? '')
  const [saveState, setSaveState] = useState({ isBusy: false, error: '', saved: false })

  const isDirty =
    status !== useCase.status || cleanComment(comment) !== (useCase.manager_comment ?? null)
  const statusError = STATUSES.includes(status) ? null : 'Select a status.'
  const idPrefix = `review-${useCase.id}`

  const details = [
    useCase.department?.name,
    useCase.ai_tool,
    formatHours(useCase.hours_saved_per_week),
    `Added ${formatDate(useCase.created_at)}`,
  ]

  function edit(setter) {
    return (event) => {
      setter(event.target.value)
      setSaveState({ isBusy: false, error: '', saved: false })
    }
  }

  function cancel() {
    setStatus(useCase.status)
    setComment(useCase.manager_comment ?? '')
    setSaveState({ isBusy: false, error: '', saved: false })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (statusError || !isDirty || saveState.isBusy) return

    setSaveState({ isBusy: true, error: '', saved: false })
    const { data, error } = await saveReview(useCase.id, {
      status,
      managerComment: cleanComment(comment),
    })
    if (error) {
      setSaveState({ isBusy: false, error: errorMessageForUseCase(error), saved: false })
      return
    }
    setComment(data.manager_comment ?? '')
    setSaveState({ isBusy: false, error: '', saved: true })
    onSaved(data)
  }

  return (
    <article className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
      <div className="flex flex-col-reverse items-start gap-2 sm:flex-row sm:justify-between sm:gap-4">
        <h2 className="text-lg font-bold break-words sm:text-xl">{useCase.title}</h2>
        <StatusBadge status={useCase.status} />
      </div>

      <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-sm text-slate-600">
        <UserIcon className="size-4 shrink-0 text-royal" />
        <span className="font-semibold text-navy">{useCase.author?.full_name ?? 'Unknown author'}</span>
        <span aria-hidden="true">·</span>
        <span>{details.filter(Boolean).join(' · ')}</span>
      </p>

      <ProblemText id={`problem-${useCase.id}`} text={useCase.problem} />

      <form
        onSubmit={handleSubmit}
        noValidate
        aria-label={`Manager review of ${useCase.title}`}
        className="mt-4 space-y-4 rounded-lg border border-line bg-ice px-4 py-4"
      >
        <h3 className="font-semibold">Manager review</h3>

        <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
          <FormField id={`${idPrefix}-status`} label="Status" error={statusError}>
            <select
              id={`${idPrefix}-status`}
              className="input"
              value={status}
              onChange={edit(setStatus)}
              aria-invalid={Boolean(statusError)}
              aria-describedby={describedBy(`${idPrefix}-status`, { error: statusError })}
            >
              {STATUSES.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </FormField>

          <FormField id={`${idPrefix}-comment`} label="Manager comment" hint="Optional.">
            <textarea
              id={`${idPrefix}-comment`}
              rows={3}
              className="input"
              value={comment}
              onChange={edit(setComment)}
              aria-describedby={describedBy(`${idPrefix}-comment`, { hint: true })}
            />
          </FormField>
        </div>

        <FormAlert>{saveState.error}</FormAlert>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
          <p role="status" className="text-sm font-medium sm:mr-auto">
            {saveState.saved && !isDirty && (
              <span className="text-status-in-use-text">Review saved.</span>
            )}
            {isDirty && !saveState.isBusy && <span className="text-slate-600">Unsaved changes</span>}
          </p>
          {isDirty && (
            <button
              type="button"
              onClick={cancel}
              disabled={saveState.isBusy}
              className="button-secondary order-last sm:order-none"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={!isDirty || saveState.isBusy}
            className="button-primary disabled:bg-periwinkle disabled:text-navy/70 disabled:shadow-none"
          >
            {saveState.isBusy ? 'Saving…' : 'Save review'}
          </button>
        </div>
      </form>
    </article>
  )
}
