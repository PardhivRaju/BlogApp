import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import { getCurrentUser, loginUser, registerUser, updateProfile } from '../api/auth'
import type { LoginInput, RegisterInput } from '../api/auth'
import { ApiError } from '../lib/api'
import type { User } from '../types/models'

const STORAGE_KEY = 'blog-app-auth'

type AuthState = {
  token: string
  user: User
} | null

function readStored(): AuthState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as AuthState
    if (!parsed?.token || !parsed.user?.id) return null
    return parsed
  } catch {
    return null
  }
}

function writeStored(state: AuthState): void {
  if (!state) {
    localStorage.removeItem(STORAGE_KEY)
    return
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

let memory: AuthState = readStored()
const listeners = new Set<() => void>()

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot(): AuthState {
  return memory
}

function setAuthState(next: AuthState): void {
  memory = next
  writeStored(next)
  listeners.forEach((l) => l())
}

type AuthContextValue = {
  token: string | null
  user: User | null
  isAuthenticated: boolean
  login: (input: LoginInput) => Promise<void>
  register: (input: RegisterInput) => Promise<void>
  refreshProfile: () => Promise<void>
  saveProfile: (input: { name: string; birthDate: string | null }) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  const login = useCallback(async (input: LoginInput) => {
    const res = await loginUser(input)
    setAuthState({ token: res.token, user: res.user })
  }, [])

  const register = useCallback(async (input: RegisterInput) => {
    const res = await registerUser(input)
    setAuthState({ token: res.token, user: res.user })
  }, [])

  const logout = useCallback(() => {
    setAuthState(null)
  }, [])

  const refreshProfile = useCallback(async () => {
    const token = memory?.token
    if (!token) return
    try {
      const res = await getCurrentUser(token)
      // Avoid writing stale data if user logged out while request was in-flight.
      if (memory?.token !== token) return
      setAuthState({ token, user: res.user })
    } catch (error) {
      // If token is invalid, clear session. If profile route is unavailable, keep current session.
      if (error instanceof ApiError) {
        if (error.status === 401) {
          setAuthState(null)
          return
        }
        if (error.status === 404) {
          return
        }
        return
      }
    }
  }, [])

  const saveProfile = useCallback(async (input: { name: string; birthDate: string | null }) => {
    if (!memory?.token) {
      throw new Error('Not authenticated')
    }
    const res = await updateProfile(memory.token, input)
    setAuthState({ token: memory.token, user: res.user })
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      token: state?.token ?? null,
      user: state?.user ?? null,
      isAuthenticated: Boolean(state?.token),
      login,
      register,
      refreshProfile,
      saveProfile,
      logout,
    }),
    [state, login, register, refreshProfile, saveProfile, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
