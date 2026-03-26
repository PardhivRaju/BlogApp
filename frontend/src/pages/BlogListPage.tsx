import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { listBlogs } from '../api/blogs'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Spinner } from '../components/ui/Spinner'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { ApiError } from '../lib/api'
import { excerpt, formatDate } from '../lib/utils'

const LIMIT = 10

export function BlogListPage() {
  const [params, setParams] = useSearchParams()
  const page = Math.max(1, Number.parseInt(params.get('page') || '1', 10) || 1)
  const qParam = params.get('q') ?? ''

  const [searchInput, setSearchInput] = useState(qParam)
  const debouncedSearch = useDebouncedValue(searchInput, 350)

  useEffect(() => {
    setSearchInput(qParam)
  }, [qParam])

  useEffect(() => {
    if (debouncedSearch === qParam) return
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (debouncedSearch) next.set('q', debouncedSearch)
        else next.delete('q')
        next.set('page', '1')
        return next
      },
      { replace: true }
    )
  }, [debouncedSearch, qParam, setParams])

  const { data, isPending, isError, error } = useQuery({
    queryKey: ['blogs', page, debouncedSearch, LIMIT],
    queryFn: () =>
      listBlogs({
        page,
        limit: LIMIT,
        q: debouncedSearch || undefined,
      }),
  })

  const setPage = (p: number) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('page', String(p))
        return next
      },
      { replace: true }
    )
  }

  const blogs = data?.blogs ?? []
  const pagination = data?.pagination
  const totalPages = pagination?.totalPages ?? 0

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Stories & ideas
          </h1>
          <p className="mt-2 max-w-xl text-sm text-slate-600 dark:text-slate-400">
            Browse posts from the community. Search by keyword and page through results.
          </p>
        </div>
        <div className="w-full sm:max-w-sm">
          <label htmlFor="blog-search" className="sr-only">
            Search blogs
          </label>
          <input
            id="blog-search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search titles & content…"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/25 dark:border-slate-700 dark:bg-slate-950/60 dark:text-white dark:placeholder:text-slate-600"
          />
        </div>
      </div>

      {isPending ? (
        <div className="flex justify-center py-20">
          <Spinner />
        </div>
      ) : null}

      {isError ? (
        <Card className="border-red-500/30 bg-red-950/20 p-6 text-sm text-red-200">
          {error instanceof ApiError ? error.message : 'Could not load blogs.'}
        </Card>
      ) : null}

      {!isPending && !isError && blogs.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="text-lg font-semibold text-slate-900 dark:text-white">No posts match</p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {debouncedSearch
              ? 'Try a different search or clear the query.'
              : 'Sign in and publish the first story on Blog App.'}
          </p>
        </Card>
      ) : null}

      <div className="grid gap-5">
        {blogs.map((blog) => (
          <Link key={blog.id} to={`/blogs/${blog.id}`} className="group block">
            <Card className="p-6 transition group-hover:border-violet-500/35 group-hover:bg-slate-100/80 dark:group-hover:bg-slate-900/55">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-500">
                <span className="font-medium text-violet-700 dark:text-violet-300/90">{blog.author_name}</span>
                <span aria-hidden>·</span>
                <time dateTime={blog.created_at}>{formatDate(blog.created_at)}</time>
              </div>
              <h2 className="mt-3 text-xl font-semibold tracking-tight text-slate-900 group-hover:text-violet-700 dark:text-white dark:group-hover:text-violet-200">
                {blog.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {excerpt(blog.content)}
              </p>
            </Card>
          </Link>
        ))}
      </div>

      {pagination && totalPages > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 pt-8 dark:border-slate-800/80">
          <p className="text-sm text-slate-600 dark:text-slate-500">
            Page <span className="font-medium text-slate-800 dark:text-slate-300">{pagination.page}</span> of{' '}
            <span className="font-medium text-slate-800 dark:text-slate-300">{totalPages}</span>
            <span className="text-slate-400 dark:text-slate-600"> · </span>
            <span>{pagination.total} posts</span>
          </p>
          <div className="flex gap-2">
            <Button type="button" variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              Previous
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
