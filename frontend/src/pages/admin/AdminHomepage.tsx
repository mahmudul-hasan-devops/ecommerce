import { useEffect, useState } from 'react'
import { adminHomepageApi, adminCategoryApi } from '@/services/admin.api'
import Modal from '@/components/admin/Modal'
import { FiPlus, FiEdit, FiTrash2 } from 'react-icons/fi'
import toast from 'react-hot-toast'

export default function AdminHomepage() {
  const [sections, setSections] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<any>(null)

  const load = () => {
    setLoading(true)
    adminHomepageApi.sections().then((r) => setSections(r.data.results || [])).finally(() => setLoading(false))
  }

  useEffect(() => { 
    load() 
    adminCategoryApi.list().then(r => setCategories(r.data.results || []))
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editing.id) await adminHomepageApi.update(editing.id, editing)
      else await adminHomepageApi.create(editing) // Ensure your API has a create method for homepage-sections
      
      toast.success('Section Saved')
      setEditing(null)
      load()
    } catch {
      toast.error('Save failed')
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this section from homepage?')) return
    await adminHomepageApi.delete(id)
    load()
  }

  const handleCategorySelect = (e: any) => {
    const selectedOptions = Array.from(e.target.selectedOptions).map((o: any) => parseInt(o.value))
    setEditing({ ...editing, selected_categories: selectedOptions })
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Dynamic Homepage Sections</h1>
        <button onClick={() => setEditing({ title: '', section_type: 'custom_products', is_enabled: true, selected_categories: [] })} className="btn-primary flex items-center gap-2">
          <FiPlus /> Add New Section
        </button>
      </div>
      
      <div className="space-y-3">
        {sections.map((section) => (
          <div key={section.id} className="bg-white p-5 rounded-lg shadow-sm border border-gray-100 flex justify-between items-center">
            <div>
              <h3 className="font-bold text-lg">{section.title || 'Untitled Section'}</h3>
              <p className="text-sm text-gray-500 uppercase">{section.section_type.replace(/_/g, ' ')} | Order: {section.display_order}</p>
              {section.selected_categories?.length > 0 && (
                <p className="text-xs text-primary-600 mt-1">Categories Linked: {section.selected_categories.length}</p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className={`px-2 py-1 text-xs rounded ${section.is_enabled ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {section.is_enabled ? 'Active' : 'Disabled'}
              </span>
              <button onClick={() => setEditing(section)} className="btn-outline px-3 py-1 text-sm"><FiEdit /> Edit</button>
              <button onClick={() => handleDelete(section.id)} className="text-red-500 hover:text-red-700"><FiTrash2 size={20}/></button>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={!!editing} onClose={() => setEditing(null)} title={editing?.id ? 'Edit Section' : 'Add Section'} size="lg">
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="label">Section Type</label>
              <select required className="input-field" value={editing.section_type} onChange={(e) => setEditing({ ...editing, section_type: e.target.value })}>
                <option value="hero_banner">Hero Banner (Slider)</option>
                <option value="promotional_banner">Promotional Banner</option>
                <option value="custom_products">Custom Products by Category</option>
                <option value="featured_categories">Featured Categories Grid</option>
                <option value="new_arrivals">New Arrivals (Auto)</option>
                <option value="best_sellers">Best Sellers (Auto)</option>
              </select>
            </div>
            <div>
              <label className="label">Section Title</label>
              <input className="input-field" value={editing.title || ''} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </div>
            <div>
              <label className="label">Subtitle</label>
              <input className="input-field" value={editing.subtitle || ''} onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })} />
            </div>
            
            {/* Show Category Selector ONLY if type is Custom Products */}
            {editing.section_type === 'custom_products' && (
              <div>
                <label className="label">Select Categories to Show (Hold Ctrl/Cmd to select multiple)</label>
                <select multiple className="input-field h-32" value={editing.selected_categories || []} onChange={handleCategorySelect}>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex gap-4">
              <label className="flex items-center gap-2"><input type="checkbox" checked={!!editing.is_enabled} onChange={(e) => setEditing({ ...editing, is_enabled: e.target.checked })} /> Enabled</label>
              <div>
                <label className="label inline mr-2">Display Order:</label>
                <input type="number" className="input-field w-20 inline" value={editing.display_order || 0} onChange={(e) => setEditing({ ...editing, display_order: parseInt(e.target.value) })} />
              </div>
            </div>
            
            <div className="flex justify-end gap-2 border-t pt-4">
              <button type="button" onClick={() => setEditing(null)} className="btn-outline">Cancel</button>
              <button type="submit" className="btn-primary">Save Section</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}