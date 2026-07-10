import { useSelector } from 'react-redux'
import type { RootState } from '@/store'

export function useAuth() {
  const auth = useSelector((state: RootState) => state.auth)
  return {
    user: auth.user,
    tokens: auth.tokens,
    isAuthenticated: auth.isAuthenticated,
    isAdmin: auth.user?.role === 'admin',
    isCustomer: auth.user?.role === 'customer',
    loading: auth.loading,
  }
}
