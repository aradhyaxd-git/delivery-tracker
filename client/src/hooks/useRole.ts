import { useAuth } from './useAuth'
import type { Role } from '../types'

export function useRole() {
  const { user, isAdmin, isAgent, isCustomer } = useAuth()
  return {
    role: user?.role as Role | undefined,
    isAdmin,
    isAgent,
    isCustomer,
    hasRole: (r: Role) => user?.role === r,
  }
}
