import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { authApi } from '@/services/auth.api'
import toast from 'react-hot-toast'

export default function ResetPasswordPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const state = (location.state || {}) as { token?: string }
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!state.token) { toast.error('Missing reset token'); return }
    setLoading(true)
    try {
      await authApi.resetPassword({ token: state.token, new_password: password, new_password_confirm: confirm })
      toast.success('Password reset. Please log in.')
      navigate('/login')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to reset')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <h2 className="text-2xl font-bold mb-4">Reset Password</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input required type="password" placeholder="New Password" className="input-field" value={password} onChange={(e) => setPassword(e.target.value)} />
        <input required type="password" placeholder="Confirm Password" className="input-field" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        <button className="btn-primary w-full" disabled={loading}>{loading ? 'Saving...' : 'Reset Password'}</button>
      </form>
    </>
  )
}
