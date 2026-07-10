import { useEffect, useState } from 'react'
import apiClient from '@/services/apiClient'
import toast from 'react-hot-toast'

export default function AdminSettings() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [company, setCompany] = useState({
    company_name: '',
    company_email: '',
    support_phone: '',
    address: '',
    default_currency: 'BDT',
  })

  useEffect(() => {
    apiClient.get('/settings/company/')
      .then((res) => {
        if (res.data?.data) {
          setCompany({
            company_name: res.data.data.company_name || '',
            company_email: res.data.data.company_email || '',
            support_phone: res.data.data.support_phone || '',
            address: res.data.data.address || '',
            default_currency: res.data.data.default_currency || 'BDT',
          })
        }
      })
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await apiClient.patch('/settings/company/', company)
      toast.success('Settings updated successfully')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update settings')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="p-8 animate-pulse">Loading settings...</div>

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Site Settings</h1>
      
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <h2 className="text-lg font-semibold mb-4 border-b pb-2">Company Information</h2>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Company Name</label>
              <input 
                className="input-field" 
                value={company.company_name} 
                onChange={e => setCompany({...company, company_name: e.target.value})} 
              />
            </div>
            <div>
              <label className="label">Support Email</label>
              <input 
                type="email"
                className="input-field" 
                value={company.company_email} 
                onChange={e => setCompany({...company, company_email: e.target.value})} 
              />
            </div>
            <div>
              <label className="label">Support Phone</label>
              <input 
                className="input-field" 
                value={company.support_phone} 
                onChange={e => setCompany({...company, support_phone: e.target.value})} 
              />
            </div>
            <div>
              <label className="label">Default Currency</label>
              <input 
                className="input-field" 
                value={company.default_currency} 
                onChange={e => setCompany({...company, default_currency: e.target.value})} 
              />
            </div>
            <div className="md:col-span-2">
              <label className="label">Office Address</label>
              <textarea 
                className="input-field" 
                rows={3}
                value={company.address} 
                onChange={e => setCompany({...company, address: e.target.value})} 
              />
            </div>
          </div>
          
          <div className="pt-4 flex justify-end">
            <button type="submit" className="btn-primary px-8" disabled={saving}>
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}