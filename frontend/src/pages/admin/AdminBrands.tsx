import { useEffect, useState } from 'react'
import { adminBrandApi } from '@/services/admin.api'
import DataTable from '@/components/admin/DataTable'
import Modal from '@/components/admin/Modal'
import { FiPlus, FiEdit, FiTrash2 } from 'react-icons/fi'
import toast from 'react-hot-toast'

const emptyBrand = {
  name: '', description: '', country_of_origin: '', website: '',
  is_featured: false, status: true, display_order: 0,
}

export default function AdminBrands() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<any>(null)

  const load = () => {
    setLoading(true)
    adminBrandApi.list().then((r) => setItems(r.data.results || [])).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editing.slug) await adminBrandApi.update(editing.slug, editing)
      else await adminBrandApi.create(editing)
      toast.success('Saved')
      setEditing(null)
      load()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Save failed')
    }
  }

  const handleDelete = async (slug: string) => {
    if (!confirm('Delete brand?')) return
    await adminBrandApi.delete(slug)
    toast.success('Deleted')
    load()
  }

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'country_of_origin', label: 'Country', render: (b: any) => b.country_of_origin || '-' },
    { key: 'product_count', label: 'Products' },
    { key: 'is_featured', label: 'Featured', render: (b: any) => b.is_featured ? '✓' : '' },
    { key: 'status', label: 'Active', render: (b: any) => b.status ? '✓' : '✗' },
    {
      key: 'actions', label: 'Actions', render: (b: any) => (
        <div className="flex gap-2">
          <button onClick={() => setEditing({ ...b })} className="text-blue-600"><FiEdit /></button>
          <button onClick={() => handleDelete(b.slug)} className="text-red-600"><FiTrash2 /></button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Brands</h1>
        <button onClick={() => setEditing({ ...emptyBrand })} className="btn-primary flex items-center gap-2"><FiPlus /> Add Brand</button>
      </div>
      <DataTable columns={columns} data={items} loading={loading} />

      <Modal isOpen={!!editing} onClose={() => setEditing(null)} title={editing?.slug ? 'Edit Brand' : 'Add Brand'} size="lg">
        {editing && (
          <form onSubmit={handleSave} className="space-y-3">
            <div>
              <label className="label">Name</label>
              <input required className="input-field" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea className="input-field" value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Country</label>
                <input className="input-field" value={editing.country_of_origin || ''} onChange={(e) => setEditing({ ...editing, country_of_origin: e.target.value })} />
              </div>
              <div>
                <label className="label">Website</label>
                <input className="input-field" value={editing.website || ''} onChange={(e) => setEditing({ ...editing, website: e.target.value })} />
              </div>
              <div>
                <label className="label">Display Order</label>
                <input type="number" className="input-field" value={editing.display_order || 0} onChange={(e) => setEditing({ ...editing, display_order: parseInt(e.target.value) || 0 })} />
              </div>
            </div>
            <div className="flex gap-4 text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" checked={!!editing.is_featured} onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })} /> Featured</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={!!editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.checked })} /> Active</label>
            </div>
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
