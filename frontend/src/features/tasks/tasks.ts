import { isAxiosError } from 'axios'
import { authenticatedApi, bearerToken } from '../auth/auth'

export type Task = {
  id: string
  title: string
  description: string | null
  status: 'pending' | 'in_progress' | 'completed'
  due_date: string | null
}

export type TaskInput = Pick<Task, 'title' | 'description' | 'status' | 'due_date'>

export type TaskStatusFilter = Task['status'] | ''

export type TaskFieldErrors = Partial<Record<keyof TaskInput, string>>

export const taskStatusLabels: Record<Task['status'], string> = {
  pending: 'Pending',
  in_progress: 'In progress',
  completed: 'Completed',
}

export type TaskPage = {
  data: Task[]
  meta: {
    current_page: number
    last_page: number
  }
}

export async function listTasks(token: string, page: number, status: TaskStatusFilter, signal: AbortSignal) {
  const response = await authenticatedApi.get<TaskPage>('/tasks', {
    headers: { Authorization: bearerToken(token) },
    params: { page, status: status || undefined },
    signal,
  })

  return response.data
}

export async function deleteTask(token: string, taskId: string) {
  try {
    await authenticatedApi.delete(`/tasks/${taskId}`, {
      headers: { Authorization: bearerToken(token) },
    })
  } catch (error) {
    // A retry can receive 404 if an earlier request already removed the task.
    if (!isAxiosError(error) || error.response?.status !== 404) throw error
  }
}

export async function createTask(token: string, input: TaskInput) {
  const response = await authenticatedApi.post<{ data: Task }>('/tasks', input, {
    headers: { Authorization: bearerToken(token) },
  })

  return response.data.data
}

export async function updateTask(token: string, taskId: string, input: Partial<TaskInput>) {
  const response = await authenticatedApi.patch<{ data: Task }>(`/tasks/${taskId}`, input, {
    headers: { Authorization: bearerToken(token) },
  })

  return response.data.data
}

export function taskSaveFeedback(error: unknown): { message: string; fields?: TaskFieldErrors } {
  if (isAxiosError<{ errors?: Record<string, string[]> }>(error)) {
    if (error.response?.status === 422) {
      const errors = error.response.data?.errors
      return {
        message: 'Review the task details and try again.',
        fields: {
          title: errors?.title?.[0],
          description: errors?.description?.[0],
          status: errors?.status?.[0],
          due_date: errors?.due_date?.[0],
        },
      }
    }

    if (error.response?.status === 404) {
      return { message: 'This task is no longer available.' }
    }
  }

  return { message: 'Could not save the task. Please try again.' }
}
