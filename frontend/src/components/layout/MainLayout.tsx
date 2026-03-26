import { Outlet } from 'react-router-dom'
import { Header } from './Header'
import { ApiStatus } from './ApiStatus'

export function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200/80 bg-slate-100/40 dark:border-slate-800/80 dark:bg-slate-950/40">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-2 px-4 py-4 text-xs text-slate-500 dark:text-slate-500 sm:flex-row sm:items-center sm:px-6">
          <ApiStatus />
          {/* <p className="text-slate-600">
            React · TypeScript · Tailwind · TanStack Query · Express API
          </p> */}
        </div>
      </footer>
    </div>
  )
}
