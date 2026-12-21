// Status colors (DEC-006). The badge always names the status, so the color is
// never the only signal.
const STYLES = {
  Idea: 'bg-status-idea text-status-idea-text before:bg-status-idea-dot',
  Testing: 'bg-status-testing text-status-testing-text before:bg-status-testing-dot',
  'In use': 'bg-status-in-use text-status-in-use-text before:bg-status-in-use-dot',
  Rejected: 'bg-status-rejected text-status-rejected-text before:bg-status-rejected-dot',
}

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold whitespace-nowrap before:size-2 before:rounded-full ${STYLES[status] ?? STYLES.Idea}`}
    >
      {status}
    </span>
  )
}
