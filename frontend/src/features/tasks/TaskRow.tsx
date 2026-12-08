import { taskStatusLabels, type Task } from './tasks'
import { buttonBase, buttonStyle } from './taskButtonStyles'

const statusStyles: Record<Task['status'], string> = {
  pending: 'bg-slate-100 text-slate-700',
  in_progress: 'bg-amber-100 text-amber-900',
  completed: 'bg-accent-soft text-accent-strong',
}

const dueDateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' })

type TaskRowProps = {
  task: Task
  today: string
  actionsDisabled: boolean
  isUpdatingStatus: boolean
  onEdit: (trigger: HTMLButtonElement) => void
  onDelete: (trigger: HTMLButtonElement) => void
  onStatusChange: (status: Task['status']) => void
}

export function TaskRow({ task, today, actionsDisabled, isUpdatingStatus, onEdit, onDelete, onStatusChange }: TaskRowProps) {
  const dueDate = task.due_date

  return (
    <li className="flex flex-col items-start gap-3 px-4 py-4 @2xl:flex-row @2xl:justify-between @2xl:px-5">
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="font-semibold wrap-anywhere">{task.title}</h2>
        {task.description && (
          <p className="text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap text-muted">{task.description}</p>
        )}
        {dueDate && (
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
            <span>Due <time dateTime={dueDate}>{dueDateFormat.format(new Date(`${dueDate}T00:00:00Z`))}</time></span>
            {task.status !== 'completed' && dueDate < today && (
              <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-800">Overdue</span>
            )}
          </p>
        )}
      </div>
      <div className="grid w-full grid-cols-2 items-center gap-2 @sm:flex @sm:w-auto @sm:flex-wrap">
        <select
          aria-label={`Status for ${task.title}`}
          value={task.status}
          disabled={actionsDisabled}
          onChange={(event) => onStatusChange(event.currentTarget.value as Task['status'])}
          className={`col-span-2 min-h-11 rounded-lg px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60 ${statusStyles[task.status]}`}
        >
          {Object.entries(taskStatusLabels).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <button
          type="button"
          aria-label={`Edit ${task.title}`}
          disabled={actionsDisabled}
          onClick={(event) => onEdit(event.currentTarget)}
          className={buttonStyle}
        >
          Edit
        </button>
        <button
          type="button"
          aria-label={`Delete ${task.title}`}
          disabled={actionsDisabled}
          onClick={(event) => onDelete(event.currentTarget)}
          className={buttonBase + ' text-red-800 hover:bg-red-50'}
        >
          Delete
        </button>
        {isUpdatingStatus && <span role="status" className="text-xs text-muted">Saving…</span>}
      </div>
    </li>
  )
}
