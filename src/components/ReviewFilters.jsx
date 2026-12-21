import { STATUSES } from '../lib/useCases.js'
import { FunnelIcon } from './icons.jsx'

// Department and status filters for the Review page. Both can be combined.
export default function ReviewFilters({ departments, departmentId, status, onChange, onClear }) {
  const hasFilters = Boolean(departmentId || status)

  return (
    <section
      aria-labelledby="filters-heading"
      className="rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5"
    >
      <h2 id="filters-heading" className="flex items-center gap-2 font-semibold">
        <FunnelIcon className="size-5 text-royal" />
        Filters
      </h2>
      <div className="mt-3 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div>
          <label htmlFor="filter-department" className="block text-sm font-semibold">
            Department
          </label>
          <select
            id="filter-department"
            className="input mt-1.5"
            value={departmentId}
            onChange={(event) => onChange('department', event.target.value)}
          >
            <option value="">All departments</option>
            {departments.map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="filter-status" className="block text-sm font-semibold">
            Status
          </label>
          <select
            id="filter-status"
            className="input mt-1.5"
            value={status}
            onChange={(event) => onChange('status', event.target.value)}
          >
            <option value="">All statuses</option>
            {STATUSES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
        {hasFilters && (
          <button type="button" onClick={onClear} className="button-secondary">
            Clear filters
          </button>
        )}
      </div>
    </section>
  )
}
