export type User = {
  id: number
  name: string
  email: string
  birth_date: string | null
}

export type Blog = {
  id: number
  title: string
  content: string
  author_id: number
  author_name: string
  author_email: string
  created_at: string
  updated_at: string
}

export type Pagination = {
  page: number
  limit: number
  total: number
  totalPages: number
}

export type AuthResponse = {
  message: string
  token: string
  user: User
}

export type BlogListResponse = {
  blogs: Blog[]
  pagination: Pagination
}

export type BlogDetailResponse = {
  blog: Blog
}

export type BlogCreateResponse = {
  message: string
  blogId: number
}

export type MessageResponse = {
  message: string
}
