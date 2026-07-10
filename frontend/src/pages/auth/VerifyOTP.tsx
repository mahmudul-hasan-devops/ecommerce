import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { authApi } from '@/services/auth.api'
import toast from 'react-hot-toast'

export default function VerifyOTPPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const state = (location.state || {}) as { identifier?: string; purpose?: string }
  const identifier = state.identifier || ''
  const purpose = state.purpose || 'email_verify'
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!identifier) { toast.error('Missing identifier'); return }
    setLoading(true)
    try {
      const { data } = await authApi.verifyOTP({ identifier, code, purpose })
      toast.success('OTP verified')
      if (purpose === 'password_reset' && data.data?.reset_token) {
        navigate('/reset-password', { state: { token: data.data.reset_token } })
      } else {
        navigate('/dashboard')
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Invalid OTP')
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (!identifier) return
    try {
      await authApi.resendOTP(identifier, purpose)
      toast.success('OTP resent')
    } catch {
      toast.error('Failed to resend')
    }
  }

  return (
    <>
      <h2 className="text-2xl font-bold mb-2">Verify OTP</h2>
      <p className="text-sm text-gray-600 mb-4">Enter the 6-digit code sent to {identifier}</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input required maxLength={6} className="input-field text-center text-2xl tracking-widest" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
        <button className="btn-primary w-full" disabled={loading}>{loading ? 'Verifying...' : 'Verify'}</button>
      </form>
      <button onClick={handleResend} className="mt-4 text-sm text-primary-600 hover:underline block mx-auto">Resend OTP</button>
    </>
  )
}
