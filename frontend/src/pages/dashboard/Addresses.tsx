import { useEffect, useState } from 'react'
import { profileApi } from '@/services/profile.api'
import toast from 'react-hot-toast'
import type { Address } from '@/types'

const emptyAddress: Address = {
  label: 'home', full_name: '', phone: '', country: 'Bangladesh',
  division: '', city: '', area: '', postal_code: '', address_line: '', landmark: '', is_default: false,
}

export default function AddressesPage() {
  const [items, setItems] = useState<Address[]>([])
  const [editing, setEditing] = useState<Address | null>(null)

  const load = () => profileApi.addresses().then((r) => setItems(r.data.results || r.data || []))

  useEffect(() => { load() }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing) return
    try {
      if (editing.id) await profileApi.updateAddress(editing.id, editing)
      else await profileApi.addAddress(editing)
      toast.success('Saved')
      setEditing(null)
      load()
    } catch {
      toast.error('Failed to save')
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this address?')) return
    await profileApi.deleteAddress(id)
    toast.success('Deleted')
    load()
  }

  const handleDefault = async (id: number) => {
    await profileApi.setDefaultAddress(id)
    toast.success('Default set')
    load()
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <h1 className="text-xl font-bold">My Addresses</h1>
        <button onClick={() => setEditing({ ...emptyAddress })} className="btn-primary">+ Add Address</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((a) => (
          <div key={a.id} className="card p-4">
            <div className="flex justify-between mb-2">
              <p className="font-medium">{a.full_name} ({a.label})</p>
              {a.is_default && <span className="text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded">Default</span>}
            </div>
            <p className="text-sm text-gray-600">{a.address_line}, {a.city}, {a.country}</p>
            <p className="text-sm text-gray-600">{a.phone}</p>
            <div className="mt-3 flex gap-2 text-sm">
              <button onClick={() => setEditing(a)} className="text-primary-600 hover:underline">Edit</button>
              {!a.is_default && <button onClick={() => handleDefault(a.id!)} className="text-primary-600 hover:underline">Set Default</button>}
              <button onClick={() => handleDelete(a.id!)} className="text-red-600 hover:underline">Delete</button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <form onSubmit={handleSave} className="bg-white rounded-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold mb-4">{editing.id ? 'Edit' : 'Add'} Address</h2>
            <div className="grid grid-cols-2 gap-3">
              <select className="input-field" value={editing.label || 'home'} onChange={(e) => setEditing({ ...editing, label: e.target.value })}>
                <option value="home">Home</option>
                <option value="office">Office</option>
                <option value="other">Other</option>
              </select>
              <input required className="input-field" placeholder="Full Name" value={editing.full_name} onChange={(e) => setEditing({ ...editing, full_name: e.target.value })} />
              <input required className="input-field" placeholder="Phone" value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} />
              <input required className="input-field" placeholder="Country" value={editing.country} onChange={(e) => setEditing({ ...editing, country: e.target.value })} />
              <input className="input-field" placeholder="Division" value={editing.division || ''} onChange={(e) => setEditing({ ...editing, division: e.target.value })} />
              <input required className="input-field" placeholder="City" value={editing.city} onChange={(e) => setEditing({ ...editing, city: e.target.value })} />
              <input className="input-field" placeholder="Area" value={editing.area || ''} onChange={(e) => setEditing({ ...editing, area: e.target.value })} />
              <input className="input-field" placeholder="Postal Code" value={editing.postal_code || ''} onChange={(e) => setEditing({ ...editing, postal_code: e.target.value })} />
              <textarea required className="input-field col-span-2" placeholder="Address Line" value={editing.address_line} onChange={(e) => setEditing({ ...editing, address_line: e.target.value })} />
              <label className="flex items-center gap-2 col-span-2 text-sm">
                <input type="checkbox" checked={!!editing.is_default} onChange={(e) => setEditing({ ...editing, is_default: e.target.checked })} />
                Set as default
              </label>
            </div>
            <div className="mt-4 flex gap-2 justify-end">
              <button type="button" onClick={() => setEditing(null)} className="btn-outline">Cancel</button>
              <button type="submit" className="btn-primary">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
