// Donut chart of use cases per status, in the DEC-006 status colors. The table
// next to it names every status with its count and share, so the colors are
// never the only signal and screen readers get the same numbers.

const RADIUS = 48
const CIRCUMFERENCE = 2 * Math.PI * RADIUS
const GAP = 2

const SEGMENT = {
  Idea: 'stroke-status-idea-dot',
  Testing: 'stroke-status-testing-dot',
  'In use': 'stroke-status-in-use-dot',
  Rejected: 'stroke-status-rejected-dot',
}
const DOT = {
  Idea: 'bg-status-idea-dot',
  Testing: 'bg-status-testing-dot',
  'In use': 'bg-status-in-use-dot',
  Rejected: 'bg-status-rejected-dot',
}

export default function StatusDonut({ items }) {
  const total = items.reduce((sum, item) => sum + item.count, 0)
  const visible = items.filter((item) => item.count > 0)
  const gap = visible.length > 1 ? GAP : 0

  // Each segment starts where the segments before it end.
  const segments = visible.map((item, index) => {
    const before = visible.slice(0, index).reduce((sum, previous) => sum + previous.count, 0)
    const length = (item.count / total) * CIRCUMFERENCE
    return {
      ...item,
      offset: (before / total) * CIRCUMFERENCE,
      length: Math.max(length - gap, 0.5),
    }
  })

  return (
    <figure className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-center lg:flex-col xl:flex-row">
      <div className="relative size-44 shrink-0">
        <svg viewBox="0 0 120 120" aria-hidden="true" className="size-full -rotate-90">
          <circle cx="60" cy="60" r={RADIUS} fill="none" strokeWidth="16" className="stroke-ice" />
          {segments.map((segment) => (
            <circle
              key={segment.status}
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              strokeWidth="16"
              strokeDasharray={`${segment.length} ${CIRCUMFERENCE - segment.length}`}
              strokeDashoffset={-segment.offset}
              className={SEGMENT[segment.status]}
            >
              <title>{`${segment.status}: ${segment.count}`}</title>
            </circle>
          ))}
        </svg>
        <p aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold tabular-nums">{total}</span>
          <span className="text-sm text-slate-600">{total === 1 ? 'use case' : 'use cases'}</span>
        </p>
      </div>

      <table className="w-full max-w-xs text-left">
        <caption className="sr-only">Number of use cases per status</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Status</th>
            <th scope="col">Use cases</th>
            <th scope="col">Share</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.status} className="border-b border-line last:border-0">
              <th scope="row" className="py-2 pr-3 font-medium">
                <span className="flex items-center gap-2">
                  <span aria-hidden="true" className={`size-3 shrink-0 rounded-full ${DOT[item.status]}`} />
                  {item.status}
                </span>
              </th>
              <td className="py-2 pr-3 text-right font-semibold tabular-nums">{item.count}</td>
              <td className="py-2 text-right text-sm text-slate-600 tabular-nums">{item.share}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
