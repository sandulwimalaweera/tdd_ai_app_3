import { useRef, useState } from 'react'
import { NavLink, Outlet } from 'react-router'
import { Brand } from '../../components/Brand'
import type { Session } from '../auth/auth'

const controlFocus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent'

type DashboardPageProps = {
  user: Session['user']
}

export function DashboardPage({ user }: DashboardPageProps) {
  const menuButton = useRef<HTMLButtonElement>(null)
  const mainContent = useRef<HTMLElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  function closeMenuAndFocusContent() {
    setMenuOpen(false)
    mainContent.current?.focus()
  }

  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <a href="#dashboard-content" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:rounded-lg focus:bg-white focus:p-3 focus:text-accent-strong">Skip to main content</a>
      <header className="flex min-h-17 items-center justify-between gap-4 border-b border-line bg-white px-4 sm:px-7">
        <div className="flex items-center gap-3">
          <button ref={menuButton} type="button" aria-expanded={menuOpen} aria-controls="dashboard-sidebar" onClick={() => setMenuOpen(!menuOpen)} className={controlFocus + ' min-h-11 rounded-lg border border-line px-3 py-2 text-sm font-medium md:hidden'}>
            {menuOpen ? 'Close menu' : 'Menu'}
          </button>
          <Brand />
        </div>
        <NavLink to="/dashboard/account" aria-label={`Account for ${user.name}`} onClick={closeMenuAndFocusContent}
          className={controlFocus + ' flex min-h-11 min-w-11 max-w-[45%] items-center justify-center rounded-full border border-line px-3 text-sm font-semibold text-accent-strong hover:bg-accent-soft aria-[current=page]:bg-accent-soft'}>
          <span className="truncate">{user.name}</span>
        </NavLink>
      </header>

      <div className="flex flex-1 flex-col md:flex-row">
        <aside onKeyDown={(event) => {
          if (event.key === 'Escape' && menuOpen && menuButton.current?.offsetWidth) {
            setMenuOpen(false)
            menuButton.current.focus()
          }
        }} id="dashboard-sidebar" className={(menuOpen ? 'flex' : 'hidden') + ' flex-col gap-2 border-b border-line bg-white p-4 md:flex md:w-60 md:shrink-0 md:border-r md:border-b-0'}>
          <nav aria-label="Main navigation" className="grid gap-1">
            <NavLink to="/dashboard" end onClick={closeMenuAndFocusContent}
              className={controlFocus + ' rounded-xl px-4 py-3 text-sm font-semibold text-muted hover:bg-paper aria-[current=page]:bg-accent-soft aria-[current=page]:text-accent-strong'}>
              Dashboard
            </NavLink>
          </nav>
        </aside>
        <main ref={mainContent} id="dashboard-content" tabIndex={-1} className="min-w-0 flex-1 px-4 py-7 sm:px-6 lg:px-10 lg:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
