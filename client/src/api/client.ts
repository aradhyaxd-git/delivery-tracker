import axios from 'axios'

export const api = axios.create({
  baseURL: (import.meta as Record<string, Record<string,string>>).env?.VITE_API_URL ?? 'http://localhost:4000/api/v1',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: false,
})

// ── Attach access token ──────────────────────────────────────────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('dt_access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// ── Silent refresh on 401 ────────────────────────────────────────────────────
let isRefreshing = false
let refreshQueue: Array<(token: string) => void> = []

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true

      if (isRefreshing) {
        // Queue other requests while refresh is in-flight
        return new Promise((resolve) => {
          refreshQueue.push((token) => {
            original.headers.Authorization = `Bearer ${token}`
            resolve(api(original))
          })
        })
      }

      isRefreshing = true
      const refresh = localStorage.getItem('dt_refresh_token')

      if (!refresh) {
        isRefreshing = false
        localStorage.removeItem('dt_access_token')
        localStorage.removeItem('dt_user')
        window.location.href = '/auth/login'
        return Promise.reject(error)
      }

      try {
        const { data } = await api.post('/auth/refresh', { refreshToken: refresh })
        localStorage.setItem('dt_access_token', data.accessToken)
        localStorage.setItem('dt_refresh_token', data.refreshToken)
        original.headers.Authorization = `Bearer ${data.accessToken}`
        refreshQueue.forEach((cb) => cb(data.accessToken))
        refreshQueue = []
        return api(original)
      } catch {
        localStorage.clear()
        window.location.href = '/auth/login'
        return Promise.reject(error)
      } finally {
        isRefreshing = false
      }
    }
    return Promise.reject(error)
  },
)

export function idempotentPost<T>(url: string, body: unknown) {
  const { v4: uuid } = require('uuid')
  return api.post<T>(url, body, { headers: { 'Idempotency-Key': uuid() } })
}
