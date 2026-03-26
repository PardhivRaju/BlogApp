import type { MessageResponse } from '../types/models'

const getBaseUrl = (): string => import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3001'

export class ApiError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(status: number, message: string, body?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

function getErrorMessage(data: unknown, fallback: string): string {
  if (data && typeof data === 'object' && 'message' in data) {
    const msg = (data as { message: unknown }).message
    if (typeof msg === 'string') return msg
  }
  return fallback
}

export async function apiRequest<T>(path: string, init: ApiRequestInit = {}): Promise<T> {
  const { token, body: rawBody, headers: initHeaders, ...rest } = init
  const headers = new Headers(initHeaders)

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  let body: BodyInit | null | undefined = rawBody as BodyInit | undefined
  if (rawBody !== undefined && typeof rawBody === 'object' && !(rawBody instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
    body = JSON.stringify(rawBody)
  }

  const res = await fetch(`${getBaseUrl()}${path}`, {
    ...rest,
    headers,
    ...(body !== undefined ? { body } : {}),
  })

  const text = await res.text()
  let data: unknown = null
  if (text) {
    try {
      data = JSON.parse(text) as unknown
    } catch {
      data = text
    }
  }

  if (!res.ok) {
    throw new ApiError(res.status, getErrorMessage(data, res.statusText), data)
  }

  return data as T
}

export type ApiRequestInit = Omit<RequestInit, 'body'> & {
  token?: string | null
  body?: unknown
}

export async function fetchHealth(): Promise<MessageResponse & { status?: string }> {
  return apiRequest('/health')
}
