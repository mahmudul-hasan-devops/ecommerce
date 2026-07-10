import { useState } from 'react'
import { authApi } from '@/services/auth.api'
import toast from 'react-hot-toast'

export default function ChangePasswordPage() {
  const [form, setForm] = useState({ old_password: '', new_password: '', new_password_confirm: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await authApi.changePassword(form)
      toast.success('Password changed')
      setForm({ old_password: '', new_password: '', new_password_confirm: '' })
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to change')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card p-6 max-w-md">
      <h1 className="text-xl font-bold mb-4">Change Password</h1>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input required type="password" placeholder="Current Password" className="input-field" value={form.old_password} onChange={(e) => setForm({ ...form, old_password: e.target.value })} />
        <input required type="password" placeholder="New Password" className="input-field" value={form.new_password} onChange={(e) => setForm({ ...form, new_password: e.target.value })} />
        <input required type="password" placeholder="Confirm New Password" className="input-field" value={form.new_password_confirm} onChange={(e) => setForm({ ...form, new_password_confirm: e.target.value })} />
        <button className="btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Change Password'}</button>
      </form>
    </div>
  )
}
