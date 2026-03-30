import { create } from 'zustand'
import type { User } from '../types'

interface AuthState {
  user: User | null
  token: string | null
  setAuth: (user: User, token: string) => void
  clearAuth: () => void
  isLoggedIn: () => boolean
}

const savedUser = localStorage.getItem('cf_user')
const savedToken = localStorage.getItem('cf_token')

export const useAuthStore = create<AuthState>((set, get) => ({
  user: savedUser ? JSON.parse(savedUser) : null,
  token: savedToken,
  setAuth: (user, token) => {
    localStorage.setItem('cf_user', JSON.stringify(user))
    localStorage.setItem('cf_token', token)
    set({ user, token })
  },
  clearAuth: () => {
    localStorage.removeItem('cf_user')
    localStorage.removeItem('cf_token')
    set({ user: null, token: null })
  },
  isLoggedIn: () => !!get().token,
}))
