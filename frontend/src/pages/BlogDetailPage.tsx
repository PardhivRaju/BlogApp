import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { deleteBlog, getBlog } from '../api/blogs'
import { Card } from '../components/ui/Card'
import { Button, buttonSurfaceClasses } from '../components/ui/Button'
import { Spinner } from '../components/ui/Spinner'
import { useAuth } from '../context/AuthContext'
import { ApiError } from '../lib/api'
import { formatDate } from '../lib/utils'

export function BlogDetailPage() {
  const { id } = useParams()
  const blogId = Number(id)
  const { token, user } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [confirmOpen, setConfirmOpen] = useState(false)

  const { data, isPending, isError, error } = useQuery({
    queryKey: ['blog', blogId],
    queryFn: () => getBlog(blogId),
    enabled: Number.isInteger(blogId) && blogId > 0,
  })

  const remove = useMutation({
    mutationFn: () => {
      if (!token) throw new Error('Not signed in')
      return deleteBlog(token, blogId)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['blogs'] })
      navigate('/', { replace: true })
    },
  })

  if (!Number.isInteger(blogId) || blogId <= 0) {
    return (
      <Card className="p-6">
        <p className="text-sm text-red-300">Invalid blog id.</p>
        <Link to="/" className="mt-4 inline-block text-sm font-medium text-violet-400 hover:text-violet-300">
          Back to feed
        </Link>
      </Card>
    )
  }

  if (isPending) {
    return (
      <div className="flex justify-center py-24">
        <Spinner />
      </div>
    )
  }

  if (isError) {
    return (
      <Card className="border-red-500/30 bg-red-950/20 p-6 text-sm text-red-200">
        {error instanceof ApiError ? error.message : 'Could not load this post.'}
        <div className="mt-4">
          <Link to="/" className="font-medium text-violet-400 hover:text-violet-300">
            Back to feed
          </Link>
        </div>
      </Card>
    )
  }

  const blog = data!.blog
  const isOwner = user !== null && blog.author_id === user.id

  return (
    <article className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            to="/"
            className="text-sm font-medium text-violet-400/90 hover:text-violet-300"
          >
            ← Feed
          </Link>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            {blog.title}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600 dark:text-slate-400">
            <span className="font-medium text-slate-800 dark:text-slate-200">{blog.author_name}</span>
            <span aria-hidden>·</span>
            <span>{blog.author_email}</span>
            <span aria-hidden>·</span>
            <time dateTime={blog.created_at}>Published {formatDate(blog.created_at)}</time>
            {blog.updated_at !== blog.created_at ? (
              <>
                <span aria-hidden>·</span>
                <time dateTime={blog.updated_at}>Updated {formatDate(blog.updated_at)}</time>
              </>
            ) : null}
          </div>
        </div>
        {isOwner ? (
          <div className="flex flex-wrap gap-2">
            <Link to={`/blogs/${blog.id}/edit`} className={buttonSurfaceClasses('secondary')}>
              Edit
            </Link>
            <Button type="button" variant="danger" onClick={() => setConfirmOpen(true)}>
              Delete
            </Button>
          </div>
        ) : null}
      </div>

      <Card className="p-6 sm:p-10">
        <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {blog.content}
        </div>
      </Card>

      {confirmOpen ? (
        <Card className="border-amber-500/25 bg-amber-950/10 p-6">
          <p className="text-sm font-medium text-amber-800 dark:text-amber-100">Delete this post permanently?</p>
          <p className="mt-1 text-xs text-amber-700/80 dark:text-amber-200/70">
            This calls DELETE /api/blogs/:id with your JWT.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button type="button" variant="secondary" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              disabled={remove.isPending}
              onClick={() => remove.mutate()}
            >
              {remove.isPending ? 'Deleting…' : 'Delete'}
            </Button>
          </div>
          {remove.isError ? (
            <p className="mt-3 text-xs text-red-300">
              {remove.error instanceof ApiError ? remove.error.message : 'Delete failed'}
            </p>
          ) : null}
        </Card>
      ) : null}
    </article>
  )
}
