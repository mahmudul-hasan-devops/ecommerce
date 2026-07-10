import { useEffect, useState } from 'react'
import { adminCategoryApi } from '@/services/admin.api'
import DataTable from '@/components/admin/DataTable'
import Modal from '@/components/admin/Modal'
import { FiPlus, FiEdit, FiTrash2, FiImage } from 'react-icons/fi'
import toast from 'react-hot-toast'

const emptyCategory = {
  name: '', description: '', parent: '', display_order: 0, is_featured: false, status: true, icon: '', image: null
}

export default function AdminCategories() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<any>(null)

  const load = () => {
    setLoading(true)
    adminCategoryApi.list().then((r) => setItems(r.data.results || [])).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const openCreate = () => setEditing({ ...emptyCategory })
  
  const openEdit = (c: any) => {
    // Ensure parent is extracted properly for editing (it might be an object or ID)
    const parentId = c.parent?.id || c.parent || ''
    setEditing({ ...c, parent: parentId })
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      // 🔴 FormData used to support Image Uploads
      const formData = new FormData()
      
      const allowedKeys = ['name', 'description', 'parent', 'display_order', 'is_featured', 'status', 'icon']
      
      allowedKeys.forEach(key => {
        const value = editing[key]
        if (typeof value === 'boolean') {
          formData.append(key, value ? 'true' : 'false')
        } else if (value !== null && value !== undefined && value !== '') {
          formData.append(key, String(value))
        }
      })

      // 🔴 Image Append Logic
      if (editing.image instanceof File) {
        formData.append('image', editing.image)
      }

      if (editing.slug) {
        await adminCategoryApi.update(editing.slug, formData)
        toast.success('Category updated successfully')
      } else {
        await adminCategoryApi.create(formData)
        toast.success('Category created successfully')
      }
      
      setEditing(null)
      load()
    } catch (err: any) {
      // Smart Error Handling
      const errorData = err.response?.data
      console.error("Category Save Error:", errorData)
      let errorMsg = 'Failed to save category'

      if (errorData && typeof errorData === 'object') {
        const entries = Object.entries(errorData).filter(([k]) => k !== 'success' && k !== 'message')
        if (entries.length > 0) {
          errorMsg = entries.map(([k, v]: any) => `${k.toUpperCase()}: ${Array.isArray(v) ? v[0] : v}`).join('\n')
        } else if (errorData.message) {
          errorMsg = errorData.message
        }
      }
      toast.error(errorMsg, { duration: 5000 })
    }
  }

  const handleDelete = async (slug: string) => {
    if (!confirm('Delete this category?')) return
    try {
      await adminCategoryApi.delete(slug)
      toast.success('Category deleted')
      load()
    } catch {
      toast.error('Failed to delete category')
    }
  }

  const columns = [
    { 
      key: 'image', label: 'Image', render: (c: any) => (
        <div className="w-12 h-12 bg-gray-50 rounded-full overflow-hidden flex items-center justify-center border border-gray-200">
          {c.image ? <img src={c.image} alt="" className="w-full h-full object-cover" /> : <FiImage className="text-gray-400" size={18} />}
        </div>
      ) 
    },
    { key: 'name', label: 'Name', render: (c: any) => <span className="font-bold text-gray-800">{c.name}</span> },
    { key: 'parent_name', label: 'Parent', render: (c: any) => c.parent_name || <span className="text-gray-400 text-xs">Root</span> },
    { key: 'product_count', label: 'Products', render: (c: any) => <span className="bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded text-xs">{c.product_count || 0}</span> },
    { key: 'display_order', label: 'Order', render: (c: any) => <span className="font-mono text-xs">{c.display_order}</span> },
    { key: 'is_featured', label: 'Featured', render: (c: any) => c.is_featured ? <span className="text-green-600 font-bold">Yes</span> : <span className="text-gray-400">No</span> },
    { key: 'status', label: 'Active', render: (c: any) => c.status ? <span className="text-green-600 font-bold">Active</span> : <span className="text-red-500 font-bold">Disabled</span> },
    {
      key: 'actions', label: 'Actions', render: (c: any) => (
        <div className="flex gap-2">
          <button onClick={() => openEdit(c)} className="text-blue-600 bg-blue-50 p-1.5 rounded hover:bg-blue-100 transition"><FiEdit size={16} /></button>
          <button onClick={() => handleDelete(c.slug)} className="text-red-600 bg-red-50 p-1.5 rounded hover:bg-red-100 transition"><FiTrash2 size={16} /></button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-4 pb-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <h1 className="text-2xl font-bold text-gray-900">Categories Management</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2 w-full sm:w-auto justify-center shadow-sm">
          <FiPlus /> Add Category
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <DataTable columns={columns} data={items} loading={loading} />
      </div>

      <Modal isOpen={!!editing} onClose={() => setEditing(null)} title={editing?.slug ? 'Edit Category' : 'Add Category'} size="xl">
        {editing && (
          <form onSubmit={handleSave} className="space-y-5">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 bg-gray-50 p-5 rounded-xl border border-gray-100">
              <div className="md:col-span-2">
                <label className="label">Category Name <span className="text-red-500">*</span></label>
                <input required className="input-field bg-white" value={editing.name || ''} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              </div>
              
              <div>
                <label className="label">Parent Category</label>
                <select className="input-field bg-white" value={editing.parent || ''} onChange={(e) => setEditing({ ...editing, parent: e.target.value ? parseInt(e.target.value) : '' })}>
                  <option value="">-- None (Root Category) --</option>
                  {items.filter((c) => c.id !== editing.id).map((c: any) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">Select a parent to make this a sub-category.</p>
              </div>

              <div>
                <label className="label">Icon Name (Optional)</label>
                <input className="input-field bg-white" placeholder="e.g. FiSmartphone" value={editing.icon || ''} onChange={(e) => setEditing({ ...editing, icon: e.target.value })} />
              </div>

              <div className="md:col-span-2">
                <label className="label">Description</label>
                <textarea className="input-field bg-white" rows={3} value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
              </div>
            </div>

            {/* 🔴 Category Image Upload Block */}
            <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
              <label className="label">Category Image / Thumbnail</label>
              <div className="flex items-center gap-4 mt-2">
                {editing.image && typeof editing.image === 'string' && (
                  <img src={editing.image} alt="Preview" className="w-16 h-16 rounded-full object-cover border border-gray-200 shadow-sm" />
                )}
                <input 
                  type="file" 
                  accept="image/*" 
                  className="input-field text-sm cursor-pointer file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100" 
                  onChange={(e) => {
                    if (e.target.files?.[0]) setEditing({ ...editing, image: e.target.files[0] })
                  }} 
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
              <div>
                <label className="label">Display Order</label>
                <input type="number" className="input-field bg-gray-50" value={editing.display_order ?? 0} onChange={(e) => setEditing({ ...editing, display_order: parseInt(e.target.value) || 0 })} />
              </div>
              
              <div className="flex flex-col gap-3 justify-center pt-2">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input type="checkbox" checked={!!editing.is_featured} onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })} className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500" /> 
                  <span className="text-sm font-medium text-gray-700 group-hover:text-primary-600">Featured Category</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input type="checkbox" checked={!!editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.checked })} className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500" /> 
                  <span className="text-sm font-medium text-gray-700 group-hover:text-primary-600">Active (Visible on website)</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t pt-4">
              <button type="button" onClick={() => setEditing(null)} className="btn-outline px-6">Cancel</button>
              <button type="submit" className="btn-primary px-8 shadow-md hover:shadow-lg">Save Category</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}