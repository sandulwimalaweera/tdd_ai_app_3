import { useEffect, useId, useRef } from 'react'
import type { Task } from './tasks'

type TaskDeleteDialogProps = {
  task: Task
  isDeleting: boolean
  error?: string | null
  onCancel: () => void
  onConfirm: () => void
}

const buttonStyle = 'min-h-11 rounded-lg px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 aria-disabled:opacity-60'

export function TaskDeleteDialog({ task, isDeleting, error, onCancel, onConfirm }: TaskDeleteDialogProps) {
  const dialogId = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const pointerStartedOnBackdrop = useRef(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    dialog.showModal()
    cancelRef.current?.focus()

    return () => dialog.close()
  }, [])

  function cancelDelete() {
    if (!isDeleting) onCancel()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={dialogId + '-title'}
      aria-describedby={dialogId + '-description'}
      onCancel={(event) => {
        event.preventDefault()
        cancelDelete()
      }}
      onPointerDown={(event) => {
        pointerStartedOnBackdrop.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        if (pointerStartedOnBackdrop.current && event.target === event.currentTarget) cancelDelete()
        pointerStartedOnBackdrop.current = false
      }}
      className="m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-md overflow-y-auto rounded-2xl border border-line bg-white text-ink shadow-xl backdrop:bg-ink/45"
    >
      <div className="flex flex-col gap-4 p-5 sm:p-6">
        <div className="flex flex-col gap-2">
          <h2 id={dialogId + '-title'} className="text-lg font-semibold">Delete task?</h2>
          <p id={dialogId + '-description'} className="text-sm leading-relaxed wrap-anywhere text-muted">
            <strong className="font-semibold text-ink">“{task.title}”</strong> will be permanently deleted.
          </p>
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-2">
          <button
            ref={cancelRef}
            type="button"
            aria-disabled={isDeleting}
            onClick={cancelDelete}
            className={buttonStyle + ' border border-line text-ink hover:bg-accent-soft focus-visible:outline-accent'}
          >
            Cancel
          </button>
          <button
            type="button"
            aria-disabled={isDeleting}
            onClick={() => {
              if (!isDeleting) onConfirm()
            }}
            className={buttonStyle + ' bg-red-700 text-white hover:bg-red-800 focus-visible:outline-red-700 aria-disabled:cursor-wait'}
          >
            {isDeleting ? 'Deleting…' : 'Delete task'}
          </button>
        </div>
      </div>
    </dialog>
  )
}
