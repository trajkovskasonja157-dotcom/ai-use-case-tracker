import { useState } from 'react'

const LONG_TEXT = 180

// The "Problem it solves" text of a use case, shortened to two lines with a
// Show more button when it is long.
export default function ProblemText({ id, text }) {
  const [expanded, setExpanded] = useState(false)
  const isLong = text.length > LONG_TEXT || text.includes('\n')

  return (
    <>
      <p id={id} className={`mt-3 break-words whitespace-pre-line ${expanded ? '' : 'line-clamp-2'}`}>
        {text}
      </p>
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          aria-controls={id}
          className="link mt-1 text-sm"
        >
          {expanded ? 'Show less' : 'Show more'}
        </button>
      )}
    </>
  )
}
