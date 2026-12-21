import { AlertCircleIcon } from './icons.jsx'

export default function FormAlert({ children }) {
  if (!children) return null
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
    >
      <AlertCircleIcon className="mt-0.5 size-4 shrink-0" />
      <p>{children}</p>
    </div>
  )
}
