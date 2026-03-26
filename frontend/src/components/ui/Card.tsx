import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/utils'

type Props = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode
}

export function Card({ className, children, ...props }: Props) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-slate-200/80 bg-white/80 shadow-lg shadow-slate-300/20 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/35 dark:shadow-black/20',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
