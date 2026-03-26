import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/utils'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

const variants: Record<Variant, string> = {
  primary:
    'bg-violet-600 text-white shadow-lg shadow-violet-900/30 focus-visible:ring-violet-400 disabled:opacity-50',
  secondary:
    'border border-slate-300 bg-white text-slate-800 focus-visible:ring-slate-500 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-100 disabled:opacity-50',
  ghost:
    'text-slate-700 bg-slate-200/70 focus-visible:ring-slate-500 dark:text-slate-300 dark:bg-slate-800/70 disabled:opacity-50',
  danger:
    'bg-red-600/90 text-white focus-visible:ring-red-400 disabled:opacity-50',
}

const baseClassName =
  'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 dark:focus-visible:ring-offset-slate-950 disabled:pointer-events-none disabled:opacity-50'

/** Use on `<Link>` / `<a>` where a real `<button>` cannot be nested. */
export function buttonSurfaceClasses(variant: Variant = 'primary'): string {
  return cn(baseClassName, variants[variant])
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  children: ReactNode
}

export function Button({ className, variant = 'primary', type = 'button', ...props }: Props) {
  return <button type={type} className={cn(baseClassName, variants[variant], className)} {...props} />
}
