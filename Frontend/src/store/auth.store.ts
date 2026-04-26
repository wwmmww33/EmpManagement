import { create } from 'zustand'
import type { UserDetailModel } from '../types/auth.types'

interface AuthState {
  user: UserDetailModel | null
  token: string | null
  isAuthenticated: boolean
  setAuth: (user: UserDetailModel, token: string) => void
  clearAuth: () => void
}

const savedUser = localStorage.getItem('user')
const savedToken = localStorage.getItem('token')

export const useAuthStore = create<AuthState>((set) => ({
  user: savedUser ? JSON.parse(savedUser) : null,
  token: savedToken ?? null,
  isAuthenticated: !!savedToken,
  setAuth: (user, token) => {
    localStorage.setItem('user', JSON.stringify(user))
    localStorage.setItem('token', token)
    set({ user, token, isAuthenticated: true })
  },
  clearAuth: () => {
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    set({ user: null, token: null, isAuthenticated: false })
  },
}))
