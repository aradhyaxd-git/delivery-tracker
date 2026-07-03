import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { authApi } from '../api/auth.api'
import { useAuthStore } from '../store/auth.store'
import type { LoginResult, UserProfile } from '../types'

interface AuthContextValue {
  user: UserProfile | null
  isAuthenticated: boolean
  isAdmin: boolean
  isAgent: boolean
  isCustomer: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<LoginResult>
  loginWithGoogle: (idToken: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { user, setTokens, setUser, clear } = useAuthStore()
  const [isLoading, setIsLoading] = useState(true)

  // Restore user from /auth/me on mount (token might exist from localStorage)
  useEffect(() => {
    const token = localStorage.getItem('dt_access_token')
    if (!token) { setIsLoading(false); return }

    authApi.me()
      .then(setUser)
      .catch(() => clear())
      .finally(() => setIsLoading(false))
  }, []) // eslint-disable-line

  const login = useCallback(async (email: string, password: string): Promise<LoginResult> => {
    const result = await authApi.login({ email, password })
    if (!result.requiresMfa && result.accessToken && result.refreshToken && result.user) {
      setTokens(result.accessToken, result.refreshToken)
      setUser(result.user)
    }
    return result
  }, [setTokens, setUser])

  const loginWithGoogle = useCallback(async (idToken: string) => {
    const result = await authApi.google(idToken)
    if (result.accessToken && result.refreshToken && result.user) {
      setTokens(result.accessToken, result.refreshToken)
      setUser(result.user)
    }
  }, [setTokens, setUser])

  const logout = useCallback(async () => {
    const refresh = localStorage.getItem('dt_refresh_token')
    if (refresh) {
      await authApi.logout(refresh).catch(() => {})
    }
    clear()
  }, [clear])

  const value: AuthContextValue = {
    user,
    isAuthenticated: !!user,
    isAdmin:    user?.role === 'ADMIN',
    isAgent:    user?.role === 'AGENT',
    isCustomer: user?.role === 'CUSTOMER',
    isLoading,
    login,
    loginWithGoogle,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
