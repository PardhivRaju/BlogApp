import { NavLink } from 'react-router-dom'
import { MoonStar, SunMedium } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { Button } from '../ui/Button'
import { cn } from '../../lib/utils'
import { useTheme } from '../../context/ThemeContext'

const navClass = ({ isActive }: { isActive: boolean }): string =>
  cn(
    'rounded-lg px-3 py-2 text-sm font-medium transition',
    isActive
      ? 'bg-violet-600 text-white'
      : 'bg-slate-200/60 text-slate-700 dark:bg-slate-800/60 dark:text-slate-300'
  )

const writeNavClass = ({ isActive }: { isActive: boolean }): string =>
  cn(
    'rounded-lg px-3 py-2 text-sm font-medium transition',
    isActive
      ? 'bg-violet-600 text-white'
      : 'bg-slate-200/60 text-slate-700 hover:bg-emerald-500 hover:text-white dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-emerald-600 dark:hover:text-white'
  )

const profileNavClass = ({ isActive }: { isActive: boolean }): string =>
  cn(
    'inline-flex items-center justify-center rounded-xl px-3 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 dark:focus-visible:ring-offset-slate-950',
    isActive
      ? 'bg-violet-600 text-white'
      : 'bg-slate-200/70 text-slate-700 dark:bg-slate-800/70 dark:text-slate-300'
  )

const btnGhostNav =
  'inline-flex items-center justify-center rounded-xl bg-slate-200/70 px-3 py-2 text-sm font-semibold text-slate-700 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 dark:bg-slate-800/70 dark:text-slate-300 dark:focus-visible:ring-offset-slate-950'

const btnPrimaryNav =
  'inline-flex items-center justify-center rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-violet-900/30 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950'

export function Header() {
  const { isAuthenticated, user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-slate-50/70 backdrop-blur-lg dark:border-slate-800/80 dark:bg-slate-950/70">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        <NavLink to="/" className="flex items-baseline gap-2 text-slate-900 dark:text-white">
          <span className="text-lg font-bold tracking-tight">Blog App</span>
          {/* <span className="hidden text-xs font-medium uppercase tracking-widest text-slate-500 sm:inline">
            Blog
          </span> */}
        </NavLink>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          <NavLink to="/" className={navClass} end>
            Feed
          </NavLink>
          {isAuthenticated ? (
            <NavLink to="/write" className={writeNavClass}>
              Write
            </NavLink>
          ) : null}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            className="px-3 py-2"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <SunMedium className="h-4 w-4" aria-hidden /> : <MoonStar className="h-4 w-4" aria-hidden />}
            <span className="sr-only">{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
          </Button>
          {isAuthenticated && user ? (
            <>
              <NavLink to="/profile" className={profileNavClass}>
                Profile
              </NavLink>
              <Button
                type="button"
                variant="ghost"
                className="px-3 py-2 hover:bg-red-500 hover:text-white dark:hover:bg-red-600 dark:hover:text-white"
                onClick={logout}
              >
                Sign out
              </Button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={btnGhostNav}>
                Sign in
              </NavLink>
              <NavLink to="/register" className={btnPrimaryNav}>
                Create account
              </NavLink>
            </>
          )}
        </div>
      </div>
      <nav
        className="flex gap-1 border-t border-slate-200/80 px-4 py-2 dark:border-slate-800/60 md:hidden"
        aria-label="Mobile primary"
      >
        <NavLink to="/" className={navClass} end>
          Feed
        </NavLink>
        {isAuthenticated ? (
          <NavLink to="/write" className={writeNavClass}>
            Write
          </NavLink>
        ) : null}
      </nav>
    </header>
  )
}
