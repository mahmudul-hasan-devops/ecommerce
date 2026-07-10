import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authApi } from '@/services/auth.api'
import toast from 'react-hot-toast'

export default function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await authApi.forgotPassword(email)
      toast.success('If the email exists, an OTP has been sent.')
      navigate('/verify-otp', { state: { identifier: email, purpose: 'password_reset' } })
    } catch {
      toast.error('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <h2 className="text-2xl font-bold mb-2">Forgot Password</h2>
      <p className="text-sm text-gray-600 mb-4">Enter your email to receive an OTP.</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="email" required className="input-field" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className="btn-primary w-full" disabled={loading}>{loading ? 'Sending...' : 'Send OTP'}</button>
      </form>
      <Link to="/login" className="block text-center mt-4 text-sm text-primary-600 hover:underline">Back to login</Link>
    </>
  )
}
