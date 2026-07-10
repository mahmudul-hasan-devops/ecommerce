import { useEffect, useState } from 'react'
import { profileApi } from '@/services/profile.api'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    profileApi.get().then((r) => setProfile(r.data.data || r.data)).catch(() => {})
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await profileApi.update({
        first_name: profile.first_name,
        last_name: profile.last_name,
        gender: profile.gender,
        birth_date: profile.birth_date,
        newsletter_opt_in: profile.newsletter_opt_in,
      })
      toast.success('Profile updated')
    } catch {
      toast.error('Update failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="card p-6">
      <h1 className="text-xl font-bold mb-4">My Profile</h1>
      <form onSubmit={handleSave} className="space-y-4 max-w-lg">
        <div><label className="label">Email</label><input disabled className="input-field bg-gray-50" value={profile.email || ''} /></div>
        <div><label className="label">Phone</label><input disabled className="input-field bg-gray-50" value={profile.phone || ''} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">First Name</label><input className="input-field" value={profile.first_name || ''} onChange={(e) => setProfile({ ...profile, first_name: e.target.value })} /></div>
          <div><label className="label">Last Name</label><input className="input-field" value={profile.last_name || ''} onChange={(e) => setProfile({ ...profile, last_name: e.target.value })} /></div>
        </div>
        <div>
          <label className="label">Gender</label>
          <select className="input-field" value={profile.gender || ''} onChange={(e) => setProfile({ ...profile, gender: e.target.value })}>
            <option value="">Select</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div><label className="label">Birth Date</label><input type="date" className="input-field" value={profile.birth_date || ''} onChange={(e) => setProfile({ ...profile, birth_date: e.target.value })} /></div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={!!profile.newsletter_opt_in} onChange={(e) => setProfile({ ...profile, newsletter_opt_in: e.target.checked })} />
          Subscribe to newsletter
        </label>
        <button className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
      </form>
    </div>
  )
}
