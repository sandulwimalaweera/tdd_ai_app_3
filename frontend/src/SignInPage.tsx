import { useState, type SubmitEvent } from 'react'
import axios from 'axios'
import { Link } from 'react-router'
import { registered } from './authSlice'
import type { Session } from './auth'
import { Brand, BrandMark } from './Brand'
import { requestSignIn } from './authSlice'
import { useAppDispatch, useAppSelector } from './store'

const fieldClass = 'h-12 w-full rounded-lg border border-line bg-white px-3.5 text-base text-ink outline-none placeholder:text-muted focus:border-accent focus:ring-3 focus:ring-accent-soft'
const controlFocus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent'

function SignInPreview() {
  return (
    <aside className="sign-in-preview hidden flex-col justify-center gap-7 overflow-hidden rounded-2xl px-8 py-10 text-white lg:flex" aria-hidden="true">
      <div className="preview-illustration">
        <div className="preview-card preview-overview">
          <p className="preview-card-title">Weekly progress</p>
          <div className="flex items-center gap-3.5">
            <div className="preview-ring" />
            <div className="grid gap-0.5">
              <strong className="text-xl font-semibold leading-none">75%</strong>
              <span className="text-muted">Tasks completed</span>
            </div>
          </div>
        </div>
        <div className="preview-card preview-today">
          <p className="preview-card-title">Today’s tasks</p>
          <p className="preview-task"><span className="preview-task-check">✓</span> Plan the week</p>
          <p className="preview-task"><span className="preview-task-check">✓</span> Review priorities</p>
          <p className="preview-task"><span className="preview-task-check preview-task-open" /> Update task list</p>
        </div>
        <div className="preview-card preview-goal">
          <p className="preview-card-title">Weekly goal</p>
          <p className="leading-none"><strong className="text-xl font-semibold">6 of 8</strong> <span className="text-muted">tasks</span></p>
          <div className="preview-meter"><span /></div>
        </div>
      </div>

      <div className="relative mx-auto flex max-w-sm flex-col items-center gap-4 text-center">
        <BrandMark />
        <p className="text-2xl font-semibold tracking-tight xl:text-[1.75rem]">Keep track of what matters</p>
        <p className="max-w-xs text-sm leading-relaxed text-teal-50/75">Organize your tasks and see what you’ve finished and what’s still ahead.</p>
      </div>
    </aside>
  )
}

export function SignInPage({ registering = false }: { registering?: boolean }) {
  const [showPassword, setShowPassword] = useState(false)
  const [creating, setCreating] = useState(false)
  const [registrationError, setRegistrationError] = useState('')
  const dispatch = useAppDispatch()
  const { status, error: signInError } = useAppSelector((state) => state.auth)
  const error = registering ? registrationError : signInError
  const isSubmitting = creating || status === 'pending'

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const fields = new FormData(event.currentTarget)
    if (registering) {
      setRegistrationError('')
      setCreating(true)
      try {
        const response = await axios.post<{ data: Session }>('/api/register', Object.fromEntries(fields), {
          headers: { Accept: 'application/json' }, timeout: 15000,
        })
        dispatch(registered(response.data.data))
      } catch (error) {
        const failure = axios.isAxiosError<{ errors?: Record<string, string[]> }>(error) ? error.response : undefined
        const messages = Object.values(failure?.data?.errors ?? {}).flat().join(' ')
        setRegistrationError(messages || (failure?.status === 429 ? 'Too many attempts. Try again in a minute.' : 'Could not create your account. Please try again.'))
      } finally {
        setCreating(false)
      }
      return
    }
    void dispatch(requestSignIn({
      email: String(fields.get('email')).trim(),
      password: String(fields.get('password')),
    }))
  }

  return (
    <main className="grid min-h-dvh items-center bg-paper sm:p-5 lg:p-7">
      <div className="mx-auto grid min-h-dvh w-full max-w-[87rem] gap-3 bg-white p-2.5 sm:min-h-[calc(100dvh-2.5rem)] sm:rounded-3xl sm:border sm:border-white sm:shadow-[0_18px_65px_#1c44451a] lg:min-h-[calc(100dvh-3.5rem)] lg:grid-cols-[0.97fr_1.03fr]">
        <section className="flex flex-col rounded-2xl px-5 py-6 sm:border sm:border-line sm:px-7">
          <Brand />

          <div className="flex flex-1 items-center justify-center py-12 sm:px-5">
            <div className="flex w-full max-w-96 flex-col gap-8">
              <div className="flex flex-col gap-2.5 text-center">
                <h1 className="text-[1.75rem] leading-tight font-semibold tracking-tight sm:text-3xl">{registering ? 'Create your account' : 'Welcome back'}</h1>
                <p className="text-sm leading-relaxed text-muted">{registering ? 'Start tracking your personal tasks.' : 'Sign in to your Personal Tracker account.'}</p>
              </div>

              <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
                {registering && <label className="grid gap-2 text-sm font-semibold">Name
                  <input name="name" autoComplete="name" maxLength={191} required className={fieldClass} />
                </label>}
                <div className="flex flex-col gap-2">
                  <label htmlFor="email" className="text-sm font-semibold">Email address</label>
                  <input id="email" name="email" type="email" autoComplete="username" maxLength={191} placeholder="Enter your email address" required className={fieldClass} />
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="password" className="text-sm font-semibold">Password</label>
                  <div className="relative">
                    <input id="password" name="password" type={showPassword ? 'text' : 'password'} autoComplete={registering ? 'new-password' : 'current-password'} minLength={registering ? 8 : undefined} placeholder={registering ? 'At least 8 characters' : 'Enter your password'} required className={fieldClass + ' pr-20'} />
                    <button type="button" aria-controls="password" onClick={() => setShowPassword(!showPassword)} className={controlFocus + ' absolute inset-y-1 right-2 rounded-md px-2 text-sm font-semibold text-accent-strong hover:bg-accent-soft'}>
                      {showPassword ? 'Hide' : 'Show'}<span className="sr-only"> password</span>
                    </button>
                  </div>
                </div>

                {registering && <label className="grid gap-2 text-sm font-semibold">Confirm password
                  <input name="password_confirmation" autoComplete="new-password" type={showPassword ? 'text' : 'password'} required className={fieldClass} />
                </label>}
                {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}

                <button type="submit" disabled={isSubmitting} className={controlFocus + ' flex min-h-12 items-center justify-center rounded-lg bg-accent px-4 text-sm font-semibold text-white shadow-[0_3px_8px_#0c6d7826] transition-colors hover:bg-accent-strong disabled:cursor-wait disabled:bg-accent-strong/75'}>
                  {registering ? (creating ? 'Creating account…' : 'Create account') : (isSubmitting ? 'Signing in…' : 'Sign in')}
                </button>
              </form>
              {!isSubmitting && <Link className="self-center text-sm font-semibold text-accent underline" to={registering ? '/sign-in' : '/register'}>
                {registering ? 'Already have an account? Sign in' : 'Create an account'}
              </Link>}
            </div>
          </div>
        </section>

        <SignInPreview />
      </div>
    </main>
  )
}
