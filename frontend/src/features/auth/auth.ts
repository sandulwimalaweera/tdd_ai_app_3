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

const apiDefaults = {
  baseURL: '/api',
  headers: { Accept: 'application/json' },
  timeout: 15_000,
}

const publicApi = axios.create(apiDefaults)
export const authenticatedApi = axios.create(apiDefaults)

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

export function signIn(email: string, password: string) {
  return requestSession('/sign-in', { email, password })
}

export function registerAccount(fields: FormData) {
  return requestSession('/register', Object.fromEntries(fields))
}

async function requestSession(path: string, fields: Record<string, FormDataEntryValue>) {
  const response = await publicApi.post<{ data: Session }>(path, fields)
  const session = response.data?.data
  if (!session?.access_token || session.token_type !== 'Bearer' || !session.user) {
    throw new Error('Invalid authentication response')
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

export type RegistrationFeedback = { message?: string; fields?: Record<string, string> }

export function registrationFeedback(error: unknown): RegistrationFeedback {
  const response = axios.isAxiosError<{ errors?: Record<string, string[]> }>(error) ? error.response : undefined
  if (response?.status === 422 && response.data?.errors) {
    const fields = Object.fromEntries(Object.entries(response.data.errors)
      .filter(([name, messages]) => ['name', 'email', 'password', 'password_confirmation'].includes(name) && messages?.length)
      .map(([name, messages]) => [name, messages.join(' ')]))
    if (Object.keys(fields).length) return { fields }
  }
  return { message: response?.status === 429
    ? 'Too many attempts. Try again in a minute.'
    : 'Could not create your account. Please try again.' }
}
