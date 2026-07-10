import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { login } from '@/store/slices/authSlice'
import { fetchCart } from '@/store/slices/cartSlice'
import type { AppDispatch } from '@/store'

export default function LoginPage() {
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as any)?.from?.pathname || '/'

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const res = await dispatch(login({ identifier, password }))
    setLoading(false)
    if (login.fulfilled.match(res)) {
      dispatch(fetchCart())
      navigate(from, { replace: true })
    }
  }

  return (
    <>
      <h2 className="text-2xl font-bold mb-6">Welcome Back</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Email or Phone</label>
          <input type="text" required value={identifier} onChange={(e) => setIdentifier(e.target.value)} className="input-field" />
        </div>
        <div>
          <label className="label">Password</label>
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="input-field" />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
      <div className="mt-4 text-sm text-center space-y-2">
        <Link to="/forgot-password" className="text-primary-600 hover:underline block">Forgot password?</Link>
        <p>
          Don't have an account? <Link to="/register" className="text-primary-600 hover:underline font-medium">Register</Link>
        </p>
      </div>
    </>
  )
}
