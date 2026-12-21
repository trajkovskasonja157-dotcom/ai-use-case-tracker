import { useState } from 'react'
import { Link } from 'react-router'
import { formatDate, formatHours } from '../lib/format.js'
import StatusBadge from './StatusBadge.jsx'

const LONG_TEXT = 180

// One use case in "My use cases". The status and manager comment are read-only.
export default function UseCaseCard({ useCase, onDelete }) {
  const [expanded, setExpanded] = useState(false)
  const isLong = useCase.problem.length > LONG_TEXT || useCase.problem.includes('\n')
  const problemId = `problem-${useCase.id}`

  const details = [
    useCase.ai_tool,
    useCase.department?.name,
    formatHours(useCase.hours_saved_per_week),
    `Added ${formatDate(useCase.created_at)}`,
  ]

  return (
    <article className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
      <div className="flex flex-col-reverse items-start gap-2 sm:flex-row sm:justify-between sm:gap-4">
        <h2 className="text-lg font-bold break-words sm:text-xl">{useCase.title}</h2>
        <StatusBadge status={useCase.status} />
      </div>

      <p className="mt-1 text-sm text-slate-600">{details.filter(Boolean).join(' · ')}</p>

      <p
        id={problemId}
        className={`mt-3 break-words whitespace-pre-line ${expanded ? '' : 'line-clamp-2'}`}
      >
        {useCase.problem}
      </p>
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          aria-controls={problemId}
          className="link mt-1 text-sm"
        >
          {expanded ? 'Show less' : 'Show more'}
        </button>
      )}

      <div className="mt-4 rounded-lg border border-line bg-ice px-4 py-3">
        <p className="text-sm font-semibold">Manager comment</p>
        <p className="mt-0.5 break-words whitespace-pre-line text-slate-700">
          {useCase.manager_comment ?? 'No manager comment yet.'}
        </p>
      </div>

      <div className="mt-4 flex gap-3 sm:justify-end">
        <Link
          to={`/app/${useCase.id}/edit`}
          aria-label={`Edit ${useCase.title}`}
          className="button-secondary flex-1 sm:flex-none"
        >
          Edit
        </Link>
        <button
          type="button"
          onClick={() => onDelete(useCase)}
          aria-label={`Delete ${useCase.title}`}
          className="button-danger-outline flex-1 sm:flex-none"
        >
          Delete
        </button>
      </div>
    </article>
  )
}
