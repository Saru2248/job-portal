import { create } from 'zustand'
import api from '@/lib/api'

interface User {
  id: string
  email: string
  name: string
}

interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
  fetchProfile: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoading: false,

  login: async (email, password) => {
    set({ isLoading: true })
    try {
      const response = await api.post('/auth/login', { email, password })
      const { accessToken, user } = response.data
      localStorage.setItem('token', accessToken)
      set({ token: accessToken, user, isLoading: false })
    } catch (error) {
      set({ isLoading: false })
      throw error
    }
  },

  register: async (name, email, password) => {
    set({ isLoading: true })
    try {
      const response = await api.post('/auth/register', { name, email, password })
      const { accessToken, user } = response.data
      localStorage.setItem('token', accessToken)
      set({ token: accessToken, user, isLoading: false })
    } catch (error) {
      set({ isLoading: false })
      throw error
    }
  },

  logout: () => {
    localStorage.removeItem('token')
    set({ user: null, token: null })
  },

  fetchProfile: async () => {
    try {
      const response = await api.get('/auth/profile')
      set({ user: response.data })
    } catch (error) {
      console.error('Failed to fetch profile:', error)
    }
  },
}))
