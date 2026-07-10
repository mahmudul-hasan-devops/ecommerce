import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

export default function AdminRoute({ children }: { children: JSX.Element }) {
  const { isAuthenticated, isAdmin, user } = useAuth()
  const location = useLocation()

  // 1. If completely logged out, send to login but remember they wanted the admin panel
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // 2. If logged in, but their role is NOT admin, reject them to the homepage
  if (!isAdmin || user?.role !== 'admin') {
    console.warn("Access Denied: You are logged in, but your role is", user?.role)
    return <Navigate to="/" replace />
  }

  // 3. Authenticated and Admin! Let them in.
  return children
}