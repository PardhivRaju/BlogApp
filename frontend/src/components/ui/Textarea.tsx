import type { TextareaHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

type Props = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string
  hint?: string
  error?: string
}

export function Textarea({ id, label, hint, error, className, ...props }: Props) {
  const taId = id ?? props.name
  return (
    <div className="space-y-1.5">
      <label htmlFor={taId} className="block text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}
      </label>
      <textarea
        id={taId}
        className={cn(
          'min-h-[200px] w-full resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/25 dark:border-slate-700 dark:bg-slate-950/60 dark:text-white dark:placeholder:text-slate-600',
          error && 'border-red-500/60 focus:border-red-500 focus:ring-red-500/20',
          className
        )}
        {...props}
      />
      {error ? <p className="text-xs text-red-400">{error}</p> : null}
      {!error && hint ? <p className="text-xs text-slate-500 dark:text-slate-500">{hint}</p> : null}
    </div>
  )
}
