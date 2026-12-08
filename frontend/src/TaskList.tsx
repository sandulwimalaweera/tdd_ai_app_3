import { useEffect, useState } from 'react'
import { listTasks, type Task, type TaskPage } from './tasks'

type TaskListState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; taskPage: TaskPage }

const statusStyles: Record<Task['status'], { label: string; className: string }> = {
  pending: { label: 'Pending', className: 'bg-slate-100 text-slate-700' },
  in_progress: { label: 'In progress', className: 'bg-amber-100 text-amber-900' },
  completed: { label: 'Completed', className: 'bg-accent-soft text-accent-strong' },
}

const buttonStyle = 'min-h-11 rounded-lg border border-line px-3.5 text-sm font-medium text-accent-strong hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50 disabled:hover:bg-white'

function TaskRow({ task }: { task: Task }) {
  const status = statusStyles[task.status]

  return (
    <li className="flex flex-col items-start gap-3 px-4 py-4 sm:flex-row sm:justify-between sm:px-5">
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="font-semibold wrap-anywhere">{task.title}</h2>
        {task.description && (
          <p className="text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap text-muted">{task.description}</p>
        )}
      </div>
      <span className={'shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ' + status.className}>
        {status.label}
      </span>
    </li>
  )
}

export function TaskList({ token }: { token: string }) {
  const [page, setPage] = useState(1)
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<TaskListState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()

    listTasks(token, page, controller.signal).then((taskPage) => {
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
  }, [token, page, attempt])

  function goToPage(nextPage: number) {
    setState({ status: 'loading' })
    setPage(nextPage)
  }

  function retry() {
    setState({ status: 'loading' })
    setAttempt((currentAttempt) => currentAttempt + 1)
  }

  return (
    <section aria-labelledby="tasks-heading" className="mx-auto flex w-full max-w-5xl flex-col gap-5">
      <h1 id="tasks-heading" className="text-2xl font-semibold tracking-tight sm:text-3xl">My tasks</h1>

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
          <p role="status" className="px-5 py-8 text-sm text-muted">You have no tasks yet.</p>
        )}

        {state.status === 'ready' && state.taskPage.data.length > 0 && (
          <>
            <ul role="list" className="divide-y divide-line">
              {state.taskPage.data.map((task) => <TaskRow key={task.id} task={task} />)}
            </ul>

            {state.taskPage.meta.last_page > 1 && (
              <nav aria-label="Task pages" className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 sm:px-5">
                <p className="text-sm text-muted" role="status">
                  Page {state.taskPage.meta.current_page} of {state.taskPage.meta.last_page}
                </p>
                <div className="flex gap-2">
                  <button type="button" className={buttonStyle} disabled={page === 1} onClick={() => goToPage(page - 1)}>
                    Previous
                  </button>
                  <button type="button" className={buttonStyle} disabled={page === state.taskPage.meta.last_page} onClick={() => goToPage(page + 1)}>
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
