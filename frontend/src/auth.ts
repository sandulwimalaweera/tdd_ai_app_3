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

const sessionKey = 'personal-tracker.session'

export function readSession(): Session | null {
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

export function storeSession(session: Session | null) {
  try {
    if (session) {
      sessionStorage.setItem(sessionKey, JSON.stringify(session))
    } else {
      sessionStorage.removeItem(sessionKey)
    }
  } catch {
    // The current page session still works when browser storage is unavailable.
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
