import { authenticatedApi, bearerToken } from './auth'

export type Task = {
  id: string
  title: string
  description: string | null
  status: 'pending' | 'in_progress' | 'completed'
}

export type TaskPage = {
  data: Task[]
  meta: {
    current_page: number
    last_page: number
  }
}

export async function listTasks(token: string, page: number, signal: AbortSignal) {
  const response = await authenticatedApi.get<TaskPage>('/tasks', {
    headers: { Authorization: bearerToken(token) },
    params: { page },
    signal,
  })

  return response.data
}
