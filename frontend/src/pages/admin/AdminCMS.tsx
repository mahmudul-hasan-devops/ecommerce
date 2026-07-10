import { useEffect, useState } from 'react'
import { adminCmsApi } from '@/services/admin.api'
import DataTable from '@/components/admin/DataTable'
import Modal from '@/components/admin/Modal'
import { FiPlus, FiEdit, FiTrash2 } from 'react-icons/fi'
import toast from 'react-hot-toast'

export default function AdminCMS() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<any>(null)

  const load = () => {
    setLoading(true)
    adminCmsApi.pages().then((r) => setItems(r.data.results || [])).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const openCreate = () => setEditing({
    title: '', content: '', excerpt: '', status: 'draft',
    meta_title: '', meta_description: '', meta_keywords: '',
  })

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editing.slug) await adminCmsApi.updatePage(editing.slug, editing)
      else await adminCmsApi.createPage(editing)
      toast.success('Saved')
      setEditing(null)
      load()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Save failed')
    }
  }

  const handleDelete = async (slug: string) => {
    if (!confirm('Delete page?')) return
    await adminCmsApi.deletePage(slug)
    toast.success('Deleted')
    load()
  }

  const columns = [
    { key: 'title', label: 'Title' },
    { key: 'slug', label: 'Slug' },
    { key: 'status', label: 'Status', render: (p: any) => <span className="capitalize text-xs px-2 py-1 bg-gray-100 rounded">{p.status}</span> },
    {
      key: 'actions', label: 'Actions', render: (p: any) => (
        <div className="flex gap-2">
          <button onClick={() => setEditing({ ...p })} className="text-blue-600"><FiEdit /></button>
          <button onClick={() => handleDelete(p.slug)} className="text-red-600"><FiTrash2 /></button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">CMS Pages</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2"><FiPlus /> Add Page</button>
      </div>
      <DataTable columns={columns} data={items} loading={loading} />

      <Modal isOpen={!!editing} onClose={() => setEditing(null)} title={editing?.slug ? 'Edit Page' : 'Add Page'} size="xl">
        {editing && (
          <form onSubmit={handleSave} className="space-y-3">
            <div><label className="label">Title</label><input required className="input-field" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></div>
            <div><label className="label">Excerpt</label><textarea className="input-field" value={editing.excerpt || ''} onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} /></div>
            <div><label className="label">Content (HTML supported)</label><textarea required rows={10} className="input-field font-mono text-sm" value={editing.content || ''} onChange={(e) => setEditing({ ...editing, content: e.target.value })} /></div>
            <div>
              <label className="label">Status</label>
              <select className="input-field" value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })}>
                <option value="draft">Draft</option>
                <option value="review">Review</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div className="border-t pt-3">
              <h3 className="font-semibold text-sm mb-2">SEO</h3>
              <div className="space-y-2">
                <div><label className="label">Meta Title</label><input className="input-field" value={editing.meta_title || ''} onChange={(e) => setEditing({ ...editing, meta_title: e.target.value })} /></div>
                <div><label className="label">Meta Description</label><textarea className="input-field" value={editing.meta_description || ''} onChange={(e) => setEditing({ ...editing, meta_description: e.target.value })} /></div>
                <div><label className="label">Meta Keywords</label><input className="input-field" value={editing.meta_keywords || ''} onChange={(e) => setEditing({ ...editing, meta_keywords: e.target.value })} /></div>
              </div>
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
