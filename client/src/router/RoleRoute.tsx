import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import type { Role } from '../types'

interface RoleRouteProps {
  children: React.ReactNode
  allowed: Role[]
  fallback?: string
}

export function RoleRoute({ children, allowed, fallback = '/dashboard' }: RoleRouteProps) {
  const { user } = useAuth()
  if (!user || !allowed.includes(user.role)) {
    return <Navigate to={fallback} replace />
  }
  return <>{children}</>
}
