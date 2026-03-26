import { apiRequest } from '../lib/api'
import type { AuthResponse, MessageResponse, User } from '../types/models'

export type RegisterInput = {
  name: string
  email: string
  password: string
}

export type LoginInput = {
  email: string
  password: string
}

export function registerUser(body: RegisterInput): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/api/auth/register', { method: 'POST', body })
}

export function loginUser(body: LoginInput): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/api/auth/login', { method: 'POST', body })
}

export function getCurrentUser(token: string): Promise<{ user: User }> {
  return apiRequest<{ user: User }>('/api/auth/me', { method: 'GET', token })
}

export function updateProfile(
  token: string,
  body: { name?: string; birthDate?: string | null }
): Promise<MessageResponse & { user: User }> {
  return apiRequest<MessageResponse & { user: User }>('/api/auth/me', {
    method: 'PATCH',
    token,
    body,
  })
}
