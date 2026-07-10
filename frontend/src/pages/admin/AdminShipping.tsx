import { useEffect, useState } from 'react'
import { adminShippingApi } from '@/services/admin.api'
import DataTable from '@/components/admin/DataTable'
import Modal from '@/components/admin/Modal'
import { formatPrice } from '@/utils/format'
import { FiPlus, FiEdit, FiTrash2 } from 'react-icons/fi'
import toast from 'react-hot-toast'

type Tab = 'zones' | 'methods'

export default function AdminShipping() {
  const [tab, setTab] = useState<Tab>('zones')
  const [zones, setZones] = useState<any[]>([])
  const [methods, setMethods] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<any>(null)

  const load = () => {
    setLoading(true)
    if (tab === 'zones') {
      adminShippingApi.zones().then((r) => setZones(r.data.results || [])).finally(() => setLoading(false))
    } else {
      Promise.all([adminShippingApi.methods(), adminShippingApi.zones()])
        .then(([m, z]) => { setMethods(m.data.results || []); setZones(z.data.results || []) })
        .finally(() => setLoading(false))
    }
  }

  useEffect(() => { load() }, [tab])

  const openCreate = () => {
    if (tab === 'zones') setEditing({ name: '', countries: [], regions: [], is_active: true })
    else setEditing({
      zone: null, name: '', description: '', base_cost: 0, per_kg_cost: 0,
      free_shipping_threshold: null, estimated_days_min: 1, estimated_days_max: 7,
      is_active: true, display_order: 0,
    })
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (tab === 'zones') {
        if (editing.id) await adminShippingApi.updateZone(editing.id, editing)
        else await adminShippingApi.createZone(editing)
      } else {
        if (editing.id) await adminShippingApi.updateMethod(editing.id, editing)
        else await adminShippingApi.createMethod(editing)
      }
      toast.success('Saved')
      setEditing(null)
      load()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Save failed')
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete?')) return
    if (tab === 'zones') await adminShippingApi.deleteZone(id)
    else await adminShippingApi.deleteMethod(id)
    toast.success('Deleted')
    load()
  }

  const zoneCols = [
    { key: 'name', label: 'Zone Name' },
    { key: 'countries', label: 'Countries', render: (z: any) => (z.countries || []).join(', ') || '-' },
    { key: 'is_active', label: 'Active', render: (z: any) => z.is_active ? '✓' : '✗' },
    {
      key: 'actions', label: 'Actions', render: (z: any) => (
        <div className="flex gap-2">
          <button onClick={() => setEditing({ ...z })} className="text-blue-600"><FiEdit /></button>
          <button onClick={() => handleDelete(z.id)} className="text-red-600"><FiTrash2 /></button>
        </div>
      ),
    },
  ]

  const methodCols = [
    { key: 'name', label: 'Method Name' },
    { key: 'zone_name', label: 'Zone' },
    { key: 'base_cost', label: 'Base Cost', render: (m: any) => formatPrice(m.base_cost) },
    { key: 'per_kg_cost', label: 'Per Kg', render: (m: any) => formatPrice(m.per_kg_cost) },
    { key: 'estimated_days', label: 'Days', render: (m: any) => `${m.estimated_days_min}-${m.estimated_days_max}` },
    { key: 'is_active', label: 'Active', render: (m: any) => m.is_active ? '✓' : '✗' },
    {
      key: 'actions', label: 'Actions', render: (m: any) => (
        <div className="flex gap-2">
          <button onClick={() => setEditing({ ...m })} className="text-blue-600"><FiEdit /></button>
          <button onClick={() => handleDelete(m.id)} className="text-red-600"><FiTrash2 /></button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Shipping</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2"><FiPlus /> Add {tab === 'zones' ? 'Zone' : 'Method'}</button>
      </div>

      <div className="flex gap-2 border-b">
        {(['zones', 'methods'] as Tab[]).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 capitalize ${tab === t ? 'border-b-2 border-primary-600 text-primary-600 font-semibold' : 'text-gray-600'}`}>{t}</button>
        ))}
      </div>

      <DataTable columns={tab === 'zones' ? zoneCols : methodCols} data={tab === 'zones' ? zones : methods} loading={loading} />

      <Modal isOpen={!!editing} onClose={() => setEditing(null)} title={editing?.id ? 'Edit' : 'Create'} size="lg">
        {editing && (
          <form onSubmit={handleSave} className="space-y-3">
            {tab === 'zones' ? (
              <>
                <div>
                  <label className="label">Zone Name</label>
                  <input required className="input-field" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                </div>
                <div>
                  <label className="label">Countries (comma-separated codes)</label>
                  <input className="input-field" value={(editing.countries || []).join(', ')} onChange={(e) => setEditing({ ...editing, countries: e.target.value.split(',').map((s: string) => s.trim()).filter(Boolean) })} />
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={!!editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} /> Active
                </label>
              </>
            ) : (
              <>
                <div>
                  <label className="label">Zone</label>
                  <select required className="input-field" value={editing.zone || ''} onChange={(e) => setEditing({ ...editing, zone: parseInt(e.target.value) })}>
                    <option value="">Select</option>
                    {zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Method Name</label>
                  <input required className="input-field" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                </div>
                <div>
                  <label className="label">Description</label>
                  <textarea className="input-field" value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="label">Base Cost</label><input type="number" step="0.01" required className="input-field" value={editing.base_cost} onChange={(e) => setEditing({ ...editing, base_cost: parseFloat(e.target.value) })} /></div>
                  <div><label className="label">Per Kg Cost</label><input type="number" step="0.01" className="input-field" value={editing.per_kg_cost} onChange={(e) => setEditing({ ...editing, per_kg_cost: parseFloat(e.target.value) })} /></div>
                  <div><label className="label">Free Shipping Threshold</label><input type="number" step="0.01" className="input-field" value={editing.free_shipping_threshold || ''} onChange={(e) => setEditing({ ...editing, free_shipping_threshold: e.target.value ? parseFloat(e.target.value) : null })} /></div>
                  <div><label className="label">Display Order</label><input type="number" className="input-field" value={editing.display_order} onChange={(e) => setEditing({ ...editing, display_order: parseInt(e.target.value) || 0 })} /></div>
                  <div><label className="label">Min Days</label><input type="number" required className="input-field" value={editing.estimated_days_min} onChange={(e) => setEditing({ ...editing, estimated_days_min: parseInt(e.target.value) })} /></div>
                  <div><label className="label">Max Days</label><input type="number" required className="input-field" value={editing.estimated_days_max} onChange={(e) => setEditing({ ...editing, estimated_days_max: parseInt(e.target.value) })} /></div>
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={!!editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} /> Active
                </label>
              </>
            )}
            <div className="flex justify-end gap-2 border-t pt-3">
              <button type="button" onClick={() => setEditing(null)} className="btn-outline">Cancel</button>
              <button type="submit" className="btn-primary">Save</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}
