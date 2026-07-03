import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { UserProfile } from '../types'

interface AuthState {
  user: UserProfile | null
  accessToken: string | null
  refreshToken: string | null
  setTokens: (access: string, refresh: string) => void
  setUser: (user: UserProfile) => void
  clear: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,

      setTokens: (access, refresh) => {
        localStorage.setItem('dt_access_token', access)
        localStorage.setItem('dt_refresh_token', refresh)
        set({ accessToken: access, refreshToken: refresh })
      },

      setUser: (user) => {
        localStorage.setItem('dt_user', JSON.stringify(user))
        set({ user })
      },

      clear: () => {
        localStorage.removeItem('dt_access_token')
        localStorage.removeItem('dt_refresh_token')
        localStorage.removeItem('dt_user')
        set({ user: null, accessToken: null, refreshToken: null })
      },
    }),
    {
      name: 'dt_auth',
      partialize: (s) => ({ user: s.user }),
    },
  ),
)
