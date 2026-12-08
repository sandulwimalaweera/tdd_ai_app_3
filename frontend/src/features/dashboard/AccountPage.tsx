import { useState } from 'react'
import type { Session } from '../auth/auth'

type AccountPageProps = {
  user: Session['user']
  onSignOut: () => Promise<void>
}

export function AccountPage({ user, onSignOut }: AccountPageProps) {
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [signOutFailed, setSignOutFailed] = useState(false)

  async function handleSignOut() {
    setIsSigningOut(true)
    setSignOutFailed(false)

    try {
      await onSignOut()
    } catch {
      setSignOutFailed(true)
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <section aria-labelledby="account-heading" className="mx-auto grid w-full max-w-5xl gap-5">
      <h1 id="account-heading" className="text-2xl font-semibold tracking-tight sm:text-3xl">Account</h1>
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
        <div className="flex items-center gap-4 border-b border-line bg-accent-soft px-5 py-6 sm:px-7">
          <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-accent text-xl font-semibold text-white">{Array.from(user.name.trim())[0]?.toLocaleUpperCase()}</span>
          <h2 className="text-lg font-semibold">Profile details</h2>
        </div>
        <dl className="grid gap-5 px-5 py-6 sm:grid-cols-2 sm:px-7">
          <div className="min-w-0"><dt className="text-sm text-muted">Name</dt><dd className="mt-1 font-medium wrap-anywhere">{user.name}</dd></div>
          <div className="min-w-0"><dt className="text-sm text-muted">Email address</dt><dd className="mt-1 font-medium wrap-anywhere">{user.email}</dd></div>
        </dl>
      </div>
      <div className="grid gap-4 rounded-2xl border border-line bg-white p-5 shadow-sm sm:grid-cols-[1fr_auto] sm:items-center sm:p-7">
        <div><h2 className="font-semibold">Current session</h2><p className="mt-1 text-sm text-muted">Sign out of Personal Tracker on this browser.</p></div>
        <button type="button" onClick={handleSignOut} disabled={isSigningOut} className="min-h-11 rounded-lg border border-accent px-5 text-sm font-semibold text-accent-strong hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-wait">
          {isSigningOut ? 'Signing out...' : 'Sign out'}
        </button>
        {signOutFailed && <p role="alert" className="text-sm text-red-800 sm:col-span-2">Could not sign out. Please try again.</p>}
      </div>
    </section>
  )
}
