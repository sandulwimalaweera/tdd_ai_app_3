import axios from 'axios'

type User = {
  id: string
  name: string
  email: string
}

export type Session = {
  access_token: string
  token_type: 'Bearer'
  user: User
}

export const authenticatedApi = axios.create({
  baseURL: '/api',
  headers: { Accept: 'application/json' },
  timeout: 15_000,
})

export function bearerToken(token: string) {
  return `Bearer ${token}`
}

export async function revokeSession(token: string) {
  try {
    await authenticatedApi.post('/sign-out', undefined, {
      headers: { Authorization: bearerToken(token) },
    })
  } catch (error) {
    // A rejected token is already unusable.
    if (!axios.isAxiosError(error) || error.response?.status !== 401) throw error
  }
}

const sessionKey = 'personal-tracker.session'

export function readLegacySession(): Session | null {
  try {
    const stored = sessionStorage.getItem(sessionKey)
    if (!stored) return null

    const session = JSON.parse(stored) as Session | null

    return session?.access_token && session.token_type === 'Bearer' &&
      typeof session.user?.name === 'string' && typeof session.user?.email === 'string'
      ? session
      : null
  } catch {
    return null
  }
}

export function clearLegacySession() {
  try {
    sessionStorage.removeItem(sessionKey)
  } catch {
    // Browser storage can be unavailable.
  }
}

export async function signIn(email: string, password: string) {
  const response = await axios.post<{ data: Session }>('/api/sign-in', {
    email,
    password,
  }, {
    headers: { Accept: 'application/json' },
    timeout: 15_000,
  })

  const session = response.data?.data
  if (!session?.access_token || session.token_type !== 'Bearer' || !session.user) {
    throw new Error('Invalid sign-in response')
  }

  return session
}

export function signInError(error: unknown) {
  if (!axios.isAxiosError(error)) return 'Sign-in failed. Please try again.'

  switch (error.response?.status) {
    case 401:
      return 'The email or password is incorrect.'
    case 422:
      return 'Enter a valid email address and password.'
    case 429:
      return 'Too many sign-in attempts. Please wait before trying again.'
    default:
      return 'Could not reach the sign-in service. Please try again.'
  }
}
