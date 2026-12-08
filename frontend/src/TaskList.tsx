import { useEffect, useRef, useState } from 'react'
import { TaskDeleteDialog } from './TaskDeleteDialog'
import { TaskForm } from './TaskForm'
import {
  createTask, deleteTask, listTasks, taskSaveFeedback, taskStatusLabels, updateTask,
  type Task, type TaskFieldErrors, type TaskInput, type TaskPage, type TaskStatusFilter,
} from './tasks'

type TaskListState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; taskPage: TaskPage }

type TaskEditor = { mode: 'create' } | { mode: 'edit'; task: Task }

const statusStyles: Record<Task['status'], string> = {
  pending: 'bg-slate-100 text-slate-700',
  in_progress: 'bg-amber-100 text-amber-900',
  completed: 'bg-accent-soft text-accent-strong',
}

const buttonBase = 'min-h-11 rounded-lg border border-line px-3.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50 disabled:hover:bg-white'
const buttonStyle = buttonBase + ' text-accent-strong hover:bg-accent-soft'
const dueDateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' })

function localCalendarDate() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')

  return `${now.getFullYear()}-${month}-${day}`
}

type TaskRowProps = {
  task: Task
  today: string
  actionsDisabled: boolean
  isUpdatingStatus: boolean
  onEdit: (trigger: HTMLButtonElement) => void
  onDelete: (trigger: HTMLButtonElement) => void
  onStatusChange: (status: Task['status']) => void
}

function TaskRow({ task, today, actionsDisabled, isUpdatingStatus, onEdit, onDelete, onStatusChange }: TaskRowProps) {
  const dueDate = task.due_date

  return (
    <li className="flex flex-col items-start gap-3 px-4 py-4 sm:flex-row sm:justify-between sm:px-5">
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
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <select
          aria-label={`Status for ${task.title}`}
          value={task.status}
          disabled={actionsDisabled}
          onChange={(event) => onStatusChange(event.currentTarget.value as Task['status'])}
          className={`min-h-11 rounded-lg px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60 ${statusStyles[task.status]}`}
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

export function TaskList({ token }: { token: string }) {
  const [today, setToday] = useState(localCalendarDate)
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<TaskStatusFilter>('')
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<TaskListState>({ status: 'loading' })
  const [editor, setEditor] = useState<TaskEditor | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [editorError, setEditorError] = useState<{ message: string; fields?: TaskFieldErrors } | null>(null)
  const [updatingStatusFor, setUpdatingStatusFor] = useState<string | null>(null)
  const [statusError, setStatusError] = useState<string | null>(null)
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const editorTrigger = useRef<HTMLButtonElement | null>(null)
  const deleteTrigger = useRef<HTMLButtonElement | null>(null)
  const filterControl = useRef<HTMLSelectElement | null>(null)
  const actionsDisabled = editor !== null || updatingStatusFor !== null || taskToDelete !== null

  useEffect(() => {
    const now = new Date()
    const nextDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
    const timeout = setTimeout(() => setToday(localCalendarDate()), nextDay.getTime() - now.getTime())

    return () => clearTimeout(timeout)
  }, [today])

  useEffect(() => {
    const controller = new AbortController()

    listTasks(token, page, statusFilter, controller.signal).then((taskPage) => {
      if (controller.signal.aborted) return

      if (page > taskPage.meta.last_page) {
        setPage(taskPage.meta.last_page)
        return
      }

      setState({ status: 'ready', taskPage })
    }).catch(() => {
      if (!controller.signal.aborted) setState({ status: 'error' })
    })

    return () => controller.abort()
  }, [token, page, statusFilter, attempt])

  function goToPage(nextPage: number) {
    setStatusError(null)
    setState({ status: 'loading' })
    setPage(nextPage)
  }

  function retry() {
    setState({ status: 'loading' })
    setAttempt((currentAttempt) => currentAttempt + 1)
  }

  function changeFilter(status: TaskStatusFilter) {
    setStatusFilter(status)
    goToPage(1)
  }

  function openEditor(nextEditor: TaskEditor, trigger: HTMLButtonElement) {
    editorTrigger.current = trigger
    setEditorError(null)
    setStatusError(null)
    setAnnouncement('')
    setEditor(nextEditor)
  }

  function closeEditor() {
    setEditor(null)
    const trigger = editorTrigger.current
    editorTrigger.current = null
    requestAnimationFrame(() => {
      if (trigger?.isConnected) trigger.focus()
      else filterControl.current?.focus()
    })
  }

  function updateVisibleTask(taskId: string, updated?: Task) {
    setState((current) => {
      if (current.status !== 'ready') return current

      const data = updated && (!statusFilter || updated.status === statusFilter)
        ? current.taskPage.data.map((task) => task.id === taskId ? updated : task)
        : current.taskPage.data.filter((task) => task.id !== taskId)

      return data.length === 0 ? { status: 'loading' } : {
        status: 'ready',
        taskPage: { ...current.taskPage, data },
      }
    })
  }

  async function saveTask(input: TaskInput) {
    if (!editor || isSaving) return

    setIsSaving(true)
    setEditorError(null)

    try {
      if (editor.mode === 'create') {
        const created = await createTask(token, input)
        if (statusFilter && created.status !== statusFilter) setStatusFilter('')
        setState({ status: 'loading' })
        setPage(1)
        setAnnouncement('Task created.')
      } else {
        updateVisibleTask(editor.task.id, await updateTask(token, editor.task.id, input))
        setAnnouncement('Task saved.')
      }

      setAttempt((currentAttempt) => currentAttempt + 1)
      closeEditor()
    } catch (error) {
      setEditorError(taskSaveFeedback(error))
    } finally {
      setIsSaving(false)
    }
  }

  async function saveStatus(task: Task, status: Task['status']) {
    if (actionsDisabled || status === task.status) return

    setUpdatingStatusFor(task.id)
    setStatusError(null)
    setAnnouncement('')

    try {
      const updated = await updateTask(token, task.id, { status })
      updateVisibleTask(task.id, updated)
      setAttempt((currentAttempt) => currentAttempt + 1)
      setAnnouncement('Task status updated.')
      if (statusFilter && updated.status !== statusFilter) {
        requestAnimationFrame(() => filterControl.current?.focus())
      }
    } catch (error) {
      const feedback = taskSaveFeedback(error)
      setStatusError(feedback.fields?.status ?? feedback.message)
    } finally {
      setUpdatingStatusFor(null)
    }
  }

  function openDeleteDialog(task: Task, trigger: HTMLButtonElement) {
    deleteTrigger.current = trigger
    setDeleteError(null)
    setStatusError(null)
    setAnnouncement('')
    setTaskToDelete(task)
  }

  function closeDeleteDialog(restoreTrigger: boolean) {
    const trigger = deleteTrigger.current
    deleteTrigger.current = null
    setTaskToDelete(null)
    requestAnimationFrame(() => {
      if (restoreTrigger && trigger?.isConnected) trigger.focus()
      else filterControl.current?.focus()
    })
  }

  async function confirmDelete() {
    if (!taskToDelete || isDeleting) return

    setDeleteError(null)
    setIsDeleting(true)

    try {
      await deleteTask(token, taskToDelete.id)
      updateVisibleTask(taskToDelete.id)
      setAttempt((currentAttempt) => currentAttempt + 1)
      setAnnouncement('Task deleted.')
      closeDeleteDialog(false)
    } catch {
      setDeleteError('Could not delete the task. Please try again.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <section aria-labelledby="tasks-heading" className="mx-auto flex w-full max-w-5xl flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 id="tasks-heading" className="text-2xl font-semibold tracking-tight sm:text-3xl">My tasks</h1>
        <button
          type="button"
          disabled={actionsDisabled}
          onClick={(event) => openEditor({ mode: 'create' }, event.currentTarget)}
          className="min-h-11 rounded-lg bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
        >
          New task
        </button>
      </div>

      <p role="status" className="sr-only">{announcement}</p>

      <label className="flex w-fit flex-wrap items-center gap-2 text-sm font-semibold">
        <span>Filter by status</span>
        <select
          ref={filterControl}
          value={statusFilter}
          disabled={actionsDisabled}
          onChange={(event) => changeFilter(event.currentTarget.value as TaskStatusFilter)}
          className={buttonStyle + ' min-w-36 bg-white'}
        >
          <option value="">All</option>
          {Object.entries(taskStatusLabels).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>

      {editor && (
        <TaskForm
          key={editor.mode === 'edit' ? editor.task.id : 'new'}
          task={editor.mode === 'edit' ? editor.task : undefined}
          isSaving={isSaving}
          fieldErrors={editorError?.fields}
          error={editorError?.message}
          onCancel={closeEditor}
          onSave={saveTask}
        />
      )}

      {taskToDelete && (
        <TaskDeleteDialog
          task={taskToDelete}
          isDeleting={isDeleting}
          error={deleteError}
          onCancel={() => closeDeleteDialog(true)}
          onConfirm={() => void confirmDelete()}
        />
      )}

      {statusError && <p role="alert" className="text-sm text-red-800">{statusError}</p>}

      <div className="rounded-2xl border border-line bg-white">
        {state.status === 'loading' && (
          <p role="status" className="px-5 py-8 text-sm text-muted">Loading tasks…</p>
        )}

        {state.status === 'error' && (
          <div className="flex flex-wrap items-center gap-3 px-5 py-6">
            <p role="alert" className="text-sm text-red-800">Could not load your tasks.</p>
            <button type="button" onClick={retry} className={buttonStyle}>Retry</button>
          </div>
        )}

        {state.status === 'ready' && state.taskPage.data.length === 0 && (
          <p role="status" className="px-5 py-8 text-sm text-muted">
            {statusFilter ? 'No tasks match this status.' : 'You have no tasks yet.'}
          </p>
        )}

        {state.status === 'ready' && state.taskPage.data.length > 0 && (
          <>
            <ul role="list" className="divide-y divide-line">
              {state.taskPage.data.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  today={today}
                  actionsDisabled={actionsDisabled}
                  isUpdatingStatus={updatingStatusFor === task.id}
                  onEdit={(trigger) => openEditor({ mode: 'edit', task }, trigger)}
                  onDelete={(trigger) => openDeleteDialog(task, trigger)}
                  onStatusChange={(status) => void saveStatus(task, status)}
                />
              ))}
            </ul>

            {state.taskPage.meta.last_page > 1 && (
              <nav aria-label="Task pages" className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 sm:px-5">
                <p className="text-sm text-muted" role="status">
                  Page {state.taskPage.meta.current_page} of {state.taskPage.meta.last_page}
                </p>
                <div className="flex gap-2">
                  <button type="button" className={buttonStyle} disabled={actionsDisabled || page === 1} onClick={() => goToPage(page - 1)}>
                    Previous
                  </button>
                  <button type="button" className={buttonStyle} disabled={actionsDisabled || page === state.taskPage.meta.last_page} onClick={() => goToPage(page + 1)}>
                    Next
                  </button>
                </div>
              </nav>
            )}
          </>
        )}
      </div>
    </section>
  )
}
