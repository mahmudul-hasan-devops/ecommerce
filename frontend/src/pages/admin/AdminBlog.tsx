import { useEffect, useState } from 'react'
import { adminBlogApi } from '@/services/admin.api'
import DataTable from '@/components/admin/DataTable'
import Modal from '@/components/admin/Modal'
import { formatDate } from '@/utils/format'
import { FiPlus, FiEdit, FiTrash2 } from 'react-icons/fi'
import toast from 'react-hot-toast'

export default function AdminBlog() {
  const [items, setItems] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<any>(null)

  const load = () => {
    setLoading(true)
    adminBlogApi.list().then((r) => setItems(r.data.results || [])).finally(() => setLoading(false))
    adminBlogApi.categories().then((r) => setCategories(r.data.results || []))
  }

  useEffect(() => { load() }, [])

  const openCreate = () => setEditing({
    title: '', content: '', excerpt: '', category: null,
    status: 'draft', reading_time: 5, tags: [],
  })

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editing.slug) await adminBlogApi.update(editing.slug, editing)
      else await adminBlogApi.create(editing)
      toast.success('Saved')
      setEditing(null)
      load()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Save failed')
    }
  }

  const handleDelete = async (slug: string) => {
    if (!confirm('Delete post?')) return
    await adminBlogApi.delete(slug)
    toast.success('Deleted')
    load()
  }

  const columns = [
    { key: 'title', label: 'Title' },
    { key: 'category_name', label: 'Category', render: (p: any) => p.category_name || '-' },
    { key: 'status', label: 'Status' },
    { key: 'view_count', label: 'Views' },
    { key: 'published_at', label: 'Published', render: (p: any) => p.published_at ? formatDate(p.published_at) : '-' },
    {
      key: 'actions', label: 'Actions', render: (p: any) => (
        <div className="flex gap-2">
          <button onClick={() => setEditing({ ...p, category: p.category })} className="text-blue-600"><FiEdit /></button>
          <button onClick={() => handleDelete(p.slug)} className="text-red-600"><FiTrash2 /></button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Blog Posts</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2"><FiPlus /> Add Post</button>
      </div>
      <DataTable columns={columns} data={items} loading={loading} />

      <Modal isOpen={!!editing} onClose={() => setEditing(null)} title={editing?.slug ? 'Edit Post' : 'Add Post'} size="xl">
        {editing && (
          <form onSubmit={handleSave} className="space-y-3">
            <div><label className="label">Title</label><input required className="input-field" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></div>
            <div>
              <label className="label">Category</label>
              <select className="input-field" value={editing.category || ''} onChange={(e) => setEditing({ ...editing, category: e.target.value ? parseInt(e.target.value) : null })}>
                <option value="">None</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div><label className="label">Excerpt</label><textarea className="input-field" value={editing.excerpt || ''} onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} /></div>
            <div><label className="label">Content</label><textarea required rows={10} className="input-field" value={editing.content || ''} onChange={(e) => setEditing({ ...editing, content: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Status</label>
                <select className="input-field" value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })}>
                  <option value="draft">Draft</option>
                  <option value="review">Review</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div><label className="label">Reading Time (min)</label><input type="number" className="input-field" value={editing.reading_time || 5} onChange={(e) => setEditing({ ...editing, reading_time: parseInt(e.target.value) || 5 })} /></div>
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
