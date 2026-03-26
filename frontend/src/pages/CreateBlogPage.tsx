import type { FormEvent } from 'react'
import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { createBlog } from '../api/blogs'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Textarea } from '../components/ui/Textarea'
import { Button } from '../components/ui/Button'
import { useAuth } from '../context/AuthContext'
import { ApiError } from '../lib/api'

export function CreateBlogPage() {
  const { token } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [submitError, setSubmitError] = useState<string | null>(null)

  const create = useMutation({
    mutationFn: () => {
      if (!token) throw new Error('Not signed in')
      return createBlog(token, { title, content })
    },
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: ['blogs'] })
      navigate(`/blogs/${res.blogId}`, { replace: true })
    },
  })

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitError(null)
    try {
      await create.mutateAsync()
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : 'Could not publish')
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Write a post</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Publishes with <code className="rounded bg-slate-200 px-1.5 py-0.5 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">POST /api/blogs</code>{' '}
          using your bearer token.
        </p>
      </div>
      <Card className="p-6 sm:p-8">
        <form onSubmit={onSubmit} className="space-y-5">
          <Input
            name="title"
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            minLength={3}
          />
          <Textarea
            name="content"
            label="Content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            minLength={10}
          />
          {submitError ? <p className="text-sm text-red-400">{submitError}</p> : null}
          <Button type="submit" disabled={create.isPending}>
            {create.isPending ? 'Publishing…' : 'Publish'}
          </Button>
        </form>
      </Card>
    </div>
  )
}
