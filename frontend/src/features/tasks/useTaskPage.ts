import { useEffect, useState } from 'react'
import { listTasks, type Task, type TaskPage, type TaskStatusFilter } from './tasks'

type TaskListState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; taskPage: TaskPage }

export function useTaskPage(token: string) {
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<TaskStatusFilter>('')
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<TaskListState>({ status: 'loading' })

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
    setState({ status: 'loading' })
    setPage(nextPage)
  }

  function retry() {
    setState({ status: 'loading' })
    refresh()
  }

  function changeFilter(status: TaskStatusFilter) {
    setStatusFilter(status)
    goToPage(1)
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

  function refresh() {
    setAttempt((currentAttempt) => currentAttempt + 1)
  }

  function showCreatedTask(task: Task) {
    if (statusFilter && task.status !== statusFilter) setStatusFilter('')
    goToPage(1)
  }

  return { state, page, statusFilter, goToPage, retry, changeFilter, updateVisibleTask, showCreatedTask, refresh }
}
