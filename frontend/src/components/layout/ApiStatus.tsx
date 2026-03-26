import { useQuery } from '@tanstack/react-query'
import { fetchHealth } from '../../lib/api'
import { cn } from '../../lib/utils'

export function ApiStatus() {
  const { isPending, isError, isSuccess, data, fetchStatus } = useQuery({
    queryKey: ['health'],
    queryFn: fetchHealth,
    staleTime: 30_000,
    retry: 1,
  })

  const dotClass = cn(
    'inline-block h-2 w-2 rounded-full transition',
    isSuccess && data?.status === 'ok'
      ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.55)]'
      : isError
        ? 'bg-amber-500'
        : 'bg-slate-600'
  )

  return (
    <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-500">
      <span className={dotClass} aria-hidden />
      {isPending && fetchStatus !== 'idle' ? (
        <span className="text-slate-600 dark:text-slate-500">Checking API…</span>
      ) : null}
      {isError ? (
        <span className="text-amber-400/90">API unreachable — start backend on port 3001</span>
      ) : null}
      {isSuccess && data?.status === 'ok' ? (
        <span>
          API <span className="font-medium text-emerald-600 dark:text-emerald-400/90">online</span>
        </span>
      ) : null}
    </div>
  )
}
