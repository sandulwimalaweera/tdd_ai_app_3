import { useEffect, useId, useRef, useState, type SubmitEvent } from 'react'
import { taskStatusLabels, type Task, type TaskFieldErrors, type TaskInput } from './tasks'

type TaskFormProps = {
  task?: Task
  isSaving: boolean
  fieldErrors?: TaskFieldErrors
  error?: string | null
  onCancel: () => void
  onSave: (input: TaskInput) => void
}

const fieldStyle = 'w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-base text-ink outline-none focus:border-accent focus:ring-3 focus:ring-accent-soft aria-[invalid=true]:border-red-500'
const buttonStyle = 'min-h-11 rounded-lg px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60'

export function TaskForm({ task, isSaving, fieldErrors, error, onCancel, onSave }: TaskFormProps) {
  const formId = useId()
  const form = useRef<HTMLFormElement>(null)
  const titleInput = useRef<HTMLInputElement>(null)
  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [status, setStatus] = useState<Task['status']>(task?.status ?? 'pending')

  useEffect(() => {
    titleInput.current?.focus()
  }, [])

  useEffect(() => {
    if (!isSaving) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [fieldErrors, isSaving])

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return

    onSave({
      title: title.trim(),
      description: description.trim() || null,
      status,
    })
  }

  return (
    <form
      ref={form}
      aria-labelledby={formId + '-heading'}
      aria-busy={isSaving}
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 sm:p-5"
    >
      <h2 id={formId + '-heading'} className="text-lg font-semibold">{task ? 'Edit task' : 'New task'}</h2>

      <fieldset disabled={isSaving} className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={formId + '-title'} className="text-sm font-semibold">Title</label>
          <input
            ref={titleInput}
            id={formId + '-title'}
            name="title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            maxLength={191}
            aria-invalid={Boolean(fieldErrors?.title)}
            aria-describedby={fieldErrors?.title ? formId + '-title-error' : undefined}
            className={fieldStyle}
          />
          {fieldErrors?.title && <p id={formId + '-title-error'} className="text-sm text-red-800">{fieldErrors.title}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={formId + '-description'} className="text-sm font-semibold">
            Description <span className="font-normal text-muted">(optional)</span>
          </label>
          <textarea
            id={formId + '-description'}
            name="description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
            maxLength={10000}
            aria-invalid={Boolean(fieldErrors?.description)}
            aria-describedby={fieldErrors?.description ? formId + '-description-error' : undefined}
            className={fieldStyle + ' resize-y'}
          />
          {fieldErrors?.description && <p id={formId + '-description-error'} className="text-sm text-red-800">{fieldErrors.description}</p>}
        </div>

        {task && (
          <div className="flex flex-col gap-1.5 sm:max-w-xs">
            <label htmlFor={formId + '-status'} className="text-sm font-semibold">Status</label>
            <select
              id={formId + '-status'}
              name="status"
              value={status}
              onChange={(event) => setStatus(event.target.value as Task['status'])}
              aria-invalid={Boolean(fieldErrors?.status)}
              aria-describedby={fieldErrors?.status ? formId + '-status-error' : undefined}
              className={fieldStyle}
            >
              {Object.entries(taskStatusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
            {fieldErrors?.status && <p id={formId + '-status-error'} className="text-sm text-red-800">{fieldErrors.status}</p>}
          </div>
        )}
      </fieldset>

      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}

      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" onClick={onCancel} disabled={isSaving} className={buttonStyle + ' border border-line text-accent-strong hover:bg-accent-soft'}>
          Cancel
        </button>
        <button type="submit" disabled={isSaving} className={buttonStyle + ' bg-accent text-white hover:bg-accent-strong disabled:cursor-wait'}>
          {isSaving ? 'Saving…' : task ? 'Save changes' : 'Create task'}
        </button>
      </div>
    </form>
  )
}
