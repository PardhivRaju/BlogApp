import type { FormEvent } from 'react'
import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getBlog, updateBlog } from '../api/blogs'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Textarea } from '../components/ui/Textarea'
import { Button, buttonSurfaceClasses } from '../components/ui/Button'
import { Spinner } from '../components/ui/Spinner'
import { useAuth } from '../context/AuthContext'
import { ApiError } from '../lib/api'

export function EditBlogPage() {
  const { id } = useParams()
  const blogId = Number(id)
  const { token, user } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [submitError, setSubmitError] = useState<string | null>(null)

  const { data, isPending, isError, error } = useQuery({
    queryKey: ['blog', blogId],
    queryFn: () => getBlog(blogId),
    enabled: Number.isInteger(blogId) && blogId > 0,
  })

  useEffect(() => {
    if (!data?.blog) return
    setTitle(data.blog.title)
    setContent(data.blog.content)
  }, [data?.blog])

  const save = useMutation({
    mutationFn: () => {
      if (!token) throw new Error('Not signed in')
      return updateBlog(token, blogId, { title, content })
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['blogs'] })
      void queryClient.invalidateQueries({ queryKey: ['blog', blogId] })
      navigate(`/blogs/${blogId}`, { replace: true })
    },
  })

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitError(null)
    try {
      await save.mutateAsync()
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : 'Could not save changes')
    }
  }

  if (!Number.isInteger(blogId) || blogId <= 0) {
    return (
      <Card className="p-6">
        <p className="text-sm text-red-300">Invalid blog id.</p>
      </Card>
    )
  }

  if (isPending || (data?.blog && !title && !content)) {
    return (
      <div className="flex justify-center py-24">
        <Spinner />
      </div>
    )
  }

  if (isError) {
    return (
      <Card className="border-red-500/30 bg-red-950/20 p-6 text-sm text-red-200">
        {error instanceof ApiError ? error.message : 'Could not load post.'}
      </Card>
    )
  }

  const blog = data!.blog
  if (!user) {
    return (
      <Card className="p-6">
        <p className="text-sm text-slate-700 dark:text-slate-300">Sign in to edit posts.</p>
        <Link to="/login" className="mt-4 inline-block text-sm font-medium text-violet-400 hover:text-violet-300">
          Sign in
        </Link>
      </Card>
    )
  }
  if (blog.author_id !== user.id) {
    return (
      <Card className="p-6">
        <p className="text-sm text-slate-700 dark:text-slate-300">You can only edit your own posts.</p>
        <Link to={`/blogs/${blogId}`} className="mt-4 inline-block text-sm font-medium text-violet-400 hover:text-violet-300">
          View post
        </Link>
      </Card>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Edit post</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Saves with <code className="rounded bg-slate-200 px-1.5 py-0.5 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">PUT /api/blogs/:id</code>.
        </p>
      </div>
      <Card className="p-6 sm:p-8">
        <form onSubmit={onSubmit} className="space-y-5">
          <Input name="title" label="Title" value={title} onChange={(e) => setTitle(e.target.value)} required minLength={3} />
          <Textarea
            name="content"
            label="Content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            minLength={10}
          />
          {submitError ? <p className="text-sm text-red-400">{submitError}</p> : null}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? 'Saving…' : 'Save changes'}
            </Button>
            <Link to={`/blogs/${blogId}`} className={buttonSurfaceClasses('secondary')}>
              Cancel
            </Link>
          </div>
        </form>
      </Card>
    </div>
  )
}
