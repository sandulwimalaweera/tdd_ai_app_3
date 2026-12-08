import { useRef, useState } from 'react'
import { NavLink } from 'react-router'
import { Brand } from '../../components/Brand'
import { TaskList } from '../tasks/TaskList'
import type { Session } from '../auth/auth'

const controlFocus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent'

type DashboardPageProps = {
  user: Session['user']
  token: string
  onSignOut: () => Promise<void>
}

export function DashboardPage({ user, token, onSignOut }: DashboardPageProps) {
  const menuButton = useRef<HTMLButtonElement>(null)
  const mainContent = useRef<HTMLElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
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
    <div className="flex min-h-dvh flex-col bg-paper">
      <a href="#dashboard-content" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:rounded-lg focus:bg-white focus:p-3 focus:text-accent-strong">Skip to tasks</a>
      <header className="flex min-h-17 items-center justify-between gap-4 border-b border-line bg-white px-4 sm:px-7">
        <div className="flex items-center gap-3">
          <button ref={menuButton} type="button" aria-expanded={menuOpen} aria-controls="dashboard-sidebar" onClick={() => setMenuOpen(!menuOpen)} className={controlFocus + ' min-h-11 rounded-lg border border-line px-3 py-2 text-sm font-medium md:hidden'}>
            {menuOpen ? 'Close menu' : 'Menu'}
          </button>
          <Brand />
        </div>
        <span title={user.email} className="hidden min-w-0 truncate text-sm font-medium text-muted sm:block">{user.name}</span>
      </header>

      <div className="flex flex-1 flex-col md:flex-row">
        <aside onKeyDown={(event) => {
          if (event.key === 'Escape' && menuOpen && menuButton.current?.offsetWidth) {
            setMenuOpen(false)
            menuButton.current.focus()
          }
        }} id="dashboard-sidebar" className={(menuOpen ? 'flex' : 'hidden') + ' flex-col gap-2 border-b border-line bg-white p-4 md:flex md:w-60 md:shrink-0 md:border-r md:border-b-0'}>
          <nav aria-label="Main navigation">
            <NavLink to="/dashboard" end onClick={() => {
              setMenuOpen(false)
              mainContent.current?.focus()
            }} className={controlFocus + ' block rounded-xl bg-accent-soft px-4 py-3 text-sm font-semibold text-accent-strong'}>
              Dashboard
            </NavLink>
          </nav>
          <button type="button" onClick={handleSignOut} disabled={isSigningOut} className={controlFocus + ' rounded-xl px-4 py-3 text-left text-sm font-medium text-muted hover:bg-accent-soft disabled:cursor-wait'}>
            {isSigningOut ? 'Signing out…' : 'Sign out'}
          </button>
          {signOutFailed && (
            <p role="alert" className="px-4 text-sm text-red-800">Could not sign out. Please try again.</p>
          )}
        </aside>
        <main ref={mainContent} id="dashboard-content" tabIndex={-1} className="min-w-0 flex-1 px-4 py-7 sm:px-6 lg:px-10 lg:py-10">
          <TaskList key={token} token={token} />
        </main>
      </div>
    </div>
  )
}
