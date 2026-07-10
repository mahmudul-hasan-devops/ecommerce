import { useEffect, useState } from 'react'
import { adminBannerApi } from '@/services/admin.api'
import DataTable from '@/components/admin/DataTable'
import Modal from '@/components/admin/Modal'
import { FiPlus, FiEdit, FiTrash2, FiImage } from 'react-icons/fi'
import toast from 'react-hot-toast'

export default function AdminBanners() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<any>(null)

  const load = () => {
    setLoading(true)
    adminBannerApi.list().then((r) => setItems(r.data.results || [])).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const openCreate = () => setEditing({
    title: '', subtitle: '', banner_type: 'homepage_slider', button_text: '',
    link_url: '', display_order: 0, is_active: true, image: null,
  })

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      // Use FormData for Image Upload
      const formData = new FormData()
      
      Object.keys(editing).forEach(key => {
        const value = editing[key]
        if (key === 'image') {
          if (value instanceof File) formData.append('image', value)
        } else if (typeof value === 'boolean') {
          formData.append(key, value ? 'true' : 'false')
        } else if (value !== null && value !== undefined && value !== '') {
          formData.append(key, String(value))
        }
      })

      if (editing.id) {
        await adminBannerApi.update(editing.id, formData)
        toast.success('Banner updated')
      } else {
        await adminBannerApi.create(formData)
        toast.success('Banner created')
      }
      setEditing(null)
      load()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save banner')
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this banner?')) return
    await adminBannerApi.delete(id)
    toast.success('Deleted')
    load()
  }

  const columns = [
    { key: 'image', label: 'Image', render: (b: any) => (
      <div className="w-16 h-10 bg-gray-100 rounded overflow-hidden flex items-center justify-center">
        {b.image ? <img src={b.image} alt="" className="w-full h-full object-cover" /> : <FiImage className="text-gray-400" />}
      </div>
    )},
    { key: 'title', label: 'Title', render: (b: any) => <span className="font-semibold">{b.title || 'Untitled'}</span> },
    { key: 'banner_type', label: 'Type', render: (b: any) => <span className="uppercase text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">{b.banner_type.replace(/_/g, ' ')}</span> },
    { key: 'is_active', label: 'Status', render: (b: any) => b.is_active ? <span className="text-green-600 font-bold">Active</span> : <span className="text-red-500">Disabled</span> },
    {
      key: 'actions', label: 'Actions', render: (b: any) => (
        <div className="flex gap-2">
          <button onClick={() => setEditing({ ...b })} className="text-blue-600 bg-blue-50 p-1.5 rounded"><FiEdit /></button>
          <button onClick={() => handleDelete(b.id)} className="text-red-600 bg-red-50 p-1.5 rounded"><FiTrash2 /></button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Banners Management</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2"><FiPlus /> Add Banner</button>
      </div>
      
      <div className="bg-white rounded-lg shadow-sm border border-gray-100">
        <DataTable columns={columns} data={items} loading={loading} />
      </div>

      <Modal isOpen={!!editing} onClose={() => setEditing(null)} title={editing?.id ? 'Edit Banner' : 'Add Banner'} size="xl">
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            
            <div className="md:col-span-2">
              <label className="label">Banner Image (Required)</label>
              <div className="flex items-center gap-4 bg-gray-50 p-3 rounded-lg border border-gray-100">
                {editing.image && typeof editing.image === 'string' && (
                  <img src={editing.image} alt="Preview" className="w-20 h-12 rounded object-cover border" />
                )}
                <input type="file" accept="image/*" className="input-field bg-white" onChange={(e) => {
                  if (e.target.files?.[0]) setEditing({ ...editing, image: e.target.files[0] })
                }} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Title</label>
                <input required className="input-field" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
              </div>
              <div>
                <label className="label">Subtitle</label>
                <input className="input-field" value={editing.subtitle || ''} onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })} />
              </div>
              
              <div>
                <label className="label">Banner Type</label>
                <select className="input-field font-semibold" value={editing.banner_type} onChange={(e) => setEditing({ ...editing, banner_type: e.target.value })}>
                  <option value="homepage_slider">Hero Banner (Homepage Slider)</option>
                  <option value="promotional">Promotional Banner</option>
                </select>
              </div>
              <div>
                <label className="label">Display Order</label>
                <input type="number" className="input-field" value={editing.display_order || 0} onChange={(e) => setEditing({ ...editing, display_order: parseInt(e.target.value) || 0 })} />
              </div>

              <div>
                <label className="label">Button Text</label>
                <input className="input-field" placeholder="e.g. Shop Now" value={editing.button_text || ''} onChange={(e) => setEditing({ ...editing, button_text: e.target.value })} />
              </div>
              <div>
                <label className="label">Link URL</label>
                <input className="input-field" placeholder="e.g. /products" value={editing.link_url || ''} onChange={(e) => setEditing({ ...editing, link_url: e.target.value })} />
              </div>
            </div>

            <div className="pt-2">
              <label className="flex items-center gap-2 cursor-pointer font-medium text-sm">
                <input type="checkbox" checked={!!editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} className="w-4 h-4 text-primary-600" /> 
                Active (Visible on website)
              </label>
            </div>
            
            <div className="flex justify-end gap-3 border-t pt-4">
              <button type="button" onClick={() => setEditing(null)} className="btn-outline px-6">Cancel</button>
              <button type="submit" className="btn-primary px-6">Save Banner</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}