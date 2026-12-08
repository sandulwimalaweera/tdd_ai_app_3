import { useState, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import { registerAccount, registrationFeedback, type RegistrationFeedback } from './auth'
import { SignInPreview } from './SignInPreview'
import { Brand } from '../../components/Brand'
import { registered, requestSignIn } from './authSlice'
import { useAppDispatch, useAppSelector } from '../../app/store'

const fieldClass = 'h-12 w-full rounded-lg border border-line bg-white px-3.5 text-base text-ink outline-none placeholder:text-muted focus:border-accent focus:ring-3 focus:ring-accent-soft aria-invalid:border-red-600 aria-invalid:focus:ring-red-100'
const controlFocus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent'

export function SignInPage({ registering = false }: { registering?: boolean }) {
  const [showPassword, setShowPassword] = useState(false)
  const [creating, setCreating] = useState(false)
  const [feedback, setFeedback] = useState<RegistrationFeedback>({})
  const dispatch = useAppDispatch()
  const { status, error: signInError } = useAppSelector((state) => state.auth)
  const error = registering ? feedback.message : signInError
  const isSubmitting = creating || status === 'pending'

  function fieldProps(name: string) {
    const invalid = Boolean(feedback.fields?.[name])
    return { 'aria-invalid': invalid || undefined, 'aria-describedby': invalid ? name + '-error' : undefined }
  }

  function fieldError(name: string) {
    const message = feedback.fields?.[name]
    return message && <p id={name + '-error'} className="text-sm font-normal text-red-800">{message}</p>
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const form = event.currentTarget
    const fields = new FormData(form)
    if (registering) {
      setFeedback({})
      if (fields.get('password') !== fields.get('password_confirmation')) {
        setFeedback({ fields: { password_confirmation: 'Enter the same password in both fields.' } })
        requestAnimationFrame(() => form.querySelector<HTMLInputElement>('[name="password_confirmation"]')?.focus())
        return
      }
      setCreating(true)
      try {
        const session = await registerAccount(fields)
        dispatch(registered(session))
      } catch (error) {
        setFeedback(registrationFeedback(error))
        requestAnimationFrame(() => form.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus())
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

          <div className="flex flex-1 items-center justify-center py-6 sm:px-5 sm:py-12">
            <div className="flex w-full max-w-96 flex-col gap-6 sm:gap-8">
              <div className="flex flex-col gap-2.5 text-center">
                <h1 className="text-[1.75rem] leading-tight font-semibold tracking-tight sm:text-3xl">{registering ? 'Create your account' : 'Welcome back'}</h1>
                <p className="text-sm leading-relaxed text-muted">{registering ? 'Start tracking your personal tasks.' : 'Sign in to your Personal Tracker account.'}</p>
              </div>

              <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
                {registering && <div className="grid gap-2 text-sm font-semibold">
                  <label htmlFor="name">Name</label>
                  <input {...fieldProps('name')} id="name" name="name" autoComplete="name" maxLength={191} required className={fieldClass} />
                  {fieldError('name')}
                </div>}
                <div className="flex flex-col gap-2">
                  <label htmlFor="email" className="text-sm font-semibold">Email address</label>
                  <input id="email" {...fieldProps('email')} name="email" type="email" autoComplete="username" maxLength={191} placeholder="Enter your email address" required className={fieldClass} />
                  {fieldError('email')}
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="password" className="text-sm font-semibold">Password</label>
                  <div className="relative">
                    <input id="password" {...fieldProps('password')} name="password" type={showPassword ? 'text' : 'password'} autoComplete={registering ? 'new-password' : 'current-password'} minLength={registering ? 8 : undefined} placeholder={registering ? 'At least 8 characters' : 'Enter your password'} required className={fieldClass + ' pr-20'} />
                    <button type="button" aria-controls="password" onClick={() => setShowPassword(!showPassword)} className={controlFocus + ' absolute inset-y-0 right-2 rounded-md px-2 text-sm font-semibold text-accent-strong hover:bg-accent-soft'}>
                      {showPassword ? 'Hide' : 'Show'}<span className="sr-only"> password</span>
                    </button>
                  </div>
                  {fieldError('password')}
                </div>

                {registering && <div className="grid gap-2 text-sm font-semibold">
                  <label htmlFor="password_confirmation">Confirm password</label>
                  <input {...fieldProps('password_confirmation')} id="password_confirmation" name="password_confirmation" autoComplete="new-password" type={showPassword ? 'text' : 'password'} required className={fieldClass} />
                  {fieldError('password_confirmation')}
                </div>}
                {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}

                <button type="submit" disabled={isSubmitting} className={controlFocus + ' flex min-h-12 items-center justify-center rounded-lg bg-accent px-4 text-sm font-semibold text-white shadow-[0_3px_8px_#0c6d7826] transition-colors hover:bg-accent-strong disabled:cursor-wait disabled:bg-accent-strong/75'}>
                  {registering ? (creating ? 'Creating account…' : 'Create account') : (isSubmitting ? 'Signing in…' : 'Sign in')}
                </button>
              </form>
              {!isSubmitting && <Link className="inline-flex min-h-11 items-center self-center rounded-sm px-2 text-sm font-semibold text-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-accent" to={registering ? '/sign-in' : '/register'}>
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
