import { apiRequest } from '../lib/api'
import type {
  BlogCreateResponse,
  BlogDetailResponse,
  BlogListResponse,
  MessageResponse,
} from '../types/models'

export type ListBlogsParams = {
  page?: number
  limit?: number
  q?: string
}

export function listBlogs(params: ListBlogsParams = {}): Promise<BlogListResponse> {
  const search = new URLSearchParams()
  if (params.page != null) search.set('page', String(params.page))
  if (params.limit != null) search.set('limit', String(params.limit))
  if (params.q) search.set('q', params.q)
  const qs = search.toString()
  return apiRequest<BlogListResponse>(`/api/blogs${qs ? `?${qs}` : ''}`)
}

export function getBlog(id: number): Promise<BlogDetailResponse> {
  return apiRequest<BlogDetailResponse>(`/api/blogs/${id}`)
}

export type CreateBlogInput = {
  title: string
  content: string
}

export function createBlog(token: string, body: CreateBlogInput): Promise<BlogCreateResponse> {
  return apiRequest<BlogCreateResponse>('/api/blogs', {
    method: 'POST',
    token,
    body,
  })
}

export type UpdateBlogInput = {
  title?: string
  content?: string
}

export function updateBlog(
  token: string,
  id: number,
  body: UpdateBlogInput
): Promise<MessageResponse> {
  return apiRequest<MessageResponse>(`/api/blogs/${id}`, {
    method: 'PUT',
    token,
    body,
  })
}

export function deleteBlog(token: string, id: number): Promise<MessageResponse> {
  return apiRequest<MessageResponse>(`/api/blogs/${id}`, {
    method: 'DELETE',
    token,
  })
}
