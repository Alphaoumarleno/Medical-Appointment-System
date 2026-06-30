import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { UserOut } from '@/types'
import { authApi } from '@/services/api'

interface AuthState {
  user:     UserOut | null
  token:    string  | null
  isLoading: boolean
  error:    string  | null

  login:    (email: string, password: string) => Promise<void>
  logout:   () => void
  setError: (error: string | null) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user:      null,
      token:     null,
      isLoading: false,
      error:     null,

      login: async (email, password) => {
        set({ isLoading: true, error: null })
        try {
          const { access_token } = await authApi.login(email, password)
          localStorage.setItem('access_token', access_token)
          set({ token: access_token, isLoading: false })
        } catch {
          set({ error: 'Email ou mot de passe incorrect.', isLoading: false })
        }
      },

      logout: () => {
        localStorage.removeItem('access_token')
        set({ user: null, token: null })
      },

      setError: (error) => set({ error }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ token: state.token }),
    }
  )
)