import { useEffect, useRef, useState } from 'react'
import { TaskDeleteDialog } from './TaskDeleteDialog'
import { useTaskPage } from './useTaskPage'
import { TaskRow } from './TaskRow'
import { buttonStyle } from './taskButtonStyles'
import { TaskForm } from './TaskForm'
import {
  createTask, deleteTask, taskSaveFeedback, taskStatusLabels, updateTask,
  type Task, type TaskFieldErrors, type TaskInput, type TaskStatusFilter,
} from './tasks'

type TaskEditor = { mode: 'create' } | { mode: 'edit'; task: Task }

function localCalendarDate() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')

  return `${now.getFullYear()}-${month}-${day}`
}

export function TaskList({ token }: { token: string }) {
  const [today, setToday] = useState(localCalendarDate)
  const { state, page, statusFilter, goToPage, retry, changeFilter, updateVisibleTask, showCreatedTask, refresh } = useTaskPage(token)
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

  function navigateToPage(nextPage: number) {
    setStatusError(null)
    goToPage(nextPage)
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

  async function saveTask(input: TaskInput) {
    if (!editor || isSaving) return

    setIsSaving(true)
    setEditorError(null)

    try {
      if (editor.mode === 'create') {
        const created = await createTask(token, input)
        showCreatedTask(created)
        setAnnouncement('Task created.')
      } else {
        updateVisibleTask(editor.task.id, await updateTask(token, editor.task.id, input))
        setAnnouncement('Task saved.')
      }

      refresh()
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
      refresh()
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
      refresh()
      setAnnouncement('Task deleted.')
      closeDeleteDialog(false)
    } catch {
      setDeleteError('Could not delete the task. Please try again.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <section aria-labelledby="tasks-heading" className="@container mx-auto flex w-full max-w-5xl flex-col gap-5">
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

      <div className="rounded-2xl border border-line bg-white shadow-sm">
        <div className="rounded-t-2xl border-b border-line bg-accent-soft/40 px-4 py-3 sm:px-5">
          <label className="flex w-fit flex-wrap items-center gap-2 text-sm font-semibold">
            <span>Filter by status</span>
            <select
              ref={filterControl}
              value={statusFilter}
              disabled={actionsDisabled}
              onChange={(event) => {
                setStatusError(null)
                changeFilter(event.currentTarget.value as TaskStatusFilter)
              }}
              className={buttonStyle + ' min-w-36 bg-white'}
            >
              <option value="">All</option>
              {Object.entries(taskStatusLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
        </div>
        {state.status === 'loading' && (
          <p role="status" className="flex min-h-32 items-center justify-center gap-3 text-sm text-muted"><span aria-hidden="true" className="size-5 rounded-full border-2 border-line border-t-accent motion-safe:animate-spin" />Loading tasks…</p>
        )}

        {state.status === 'error' && (
          <div className="flex min-h-32 flex-wrap items-center justify-center gap-4 rounded-b-2xl bg-red-50/50 px-5 py-6">
            <p role="alert" className="text-sm text-red-800">Could not load your tasks.</p>
            <button type="button" onClick={retry} className={buttonStyle}>Retry</button>
          </div>
        )}

        {state.status === 'ready' && state.taskPage.data.length === 0 && (
          <div className="grid justify-items-center gap-3 px-5 py-9 text-center">
            <p role="status" className="font-semibold text-ink">
              {statusFilter ? 'No tasks match this status.' : 'You have no tasks yet.'}
            </p>
            {!editor && (statusFilter ? (
              <button type="button" className={buttonStyle} onClick={() => {
                setStatusError(null)
                changeFilter('')
                filterControl.current?.focus()
              }}>Show all tasks</button>
            ) : (
              <button type="button" className={buttonStyle} onClick={(event) => openEditor({ mode: 'create' }, event.currentTarget)}>
                Create your first task
              </button>
            ))}
          </div>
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
                  <button type="button" className={buttonStyle} disabled={actionsDisabled || page === 1} onClick={() => navigateToPage(page - 1)}>
                    Previous
                  </button>
                  <button type="button" className={buttonStyle} disabled={actionsDisabled || page === state.taskPage.meta.last_page} onClick={() => navigateToPage(page + 1)}>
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
