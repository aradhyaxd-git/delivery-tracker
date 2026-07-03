import { api } from './client'
import type { LoginResult, UserProfile } from '../types'

interface RegisterBody {
  name: string
  email: string
  password: string
  role: 'CUSTOMER' | 'AGENT'
}
interface LoginBody { email: string; password: string }

export const authApi = {
  register: (body: RegisterBody) =>
    api.post<{ user: UserProfile }>('/auth/register', body).then(r => r.data),

  login: (body: LoginBody) =>
    api.post<LoginResult>('/auth/login', body).then(r => r.data),

  me: () =>
    api.get<UserProfile>('/auth/me').then(r => r.data),

  refresh: (refreshToken: string) =>
    api.post<{ accessToken: string; refreshToken: string }>('/auth/refresh', { refreshToken }).then(r => r.data),

  logout: (refreshToken: string) =>
    api.post('/auth/logout', { refreshToken }).then(r => r.data),

  google: (idToken: string) =>
    api.post<LoginResult>('/auth/google', { idToken }).then(r => r.data),

  mfaSetup: () =>
    api.post<{ qrUri: string; secret: string }>('/auth/mfa/setup').then(r => r.data),

  mfaConfirm: (code: string) =>
    api.post<{ backupCodes: string[] }>('/auth/mfa/confirm', { code }).then(r => r.data),

  mfaChallenge: (body: { challengeToken: string; code: string }) =>
    api.post<LoginResult>('/auth/mfa/challenge', body).then(r => r.data),

  mfaBackupCode: (body: { challengeToken: string; backupCode: string }) =>
    api.post<LoginResult>('/auth/mfa/backup-code', body).then(r => r.data),

  mfaDisable: (code: string) =>
    api.post('/auth/mfa/disable', { code }).then(r => r.data),
}
