import { useEffect, useRef } from 'react'
import FormAlert from './FormAlert.jsx'

// Modal confirmation. Escape and Cancel close it.
export default function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  busyLabel,
  isBusy,
  error,
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault()
        if (!isBusy) onCancel()
      }}
      aria-labelledby="confirm-dialog-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-line bg-white p-6 text-navy shadow-card backdrop:bg-navy/40"
    >
      <h2 id="confirm-dialog-title" className="text-xl font-bold">
        {title}
      </h2>
      <div className="mt-2 text-slate-700">{children}</div>
      {error && (
        <div className="mt-4">
          <FormAlert>{error}</FormAlert>
        </div>
      )}
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          autoFocus
          onClick={onCancel}
          disabled={isBusy}
          className="button-secondary"
        >
          Cancel
        </button>
        <button type="button" onClick={onConfirm} disabled={isBusy} className="button-danger">
          {isBusy ? busyLabel : confirmLabel}
        </button>
      </div>
    </dialog>
  )
}
