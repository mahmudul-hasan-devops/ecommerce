import { useEffect, useState } from 'react'
import { adminSeoApi } from '@/services/admin.api'
import DataTable from '@/components/admin/DataTable'
import Modal from '@/components/admin/Modal'
import { FiPlus, FiEdit, FiTrash2 } from 'react-icons/fi'
import toast from 'react-hot-toast'

type Tab = 'settings' | 'redirects'

export default function AdminSEO() {
  const [tab, setTab] = useState<Tab>('settings')
  const [settings, setSettings] = useState<any>(null)
  const [redirects, setRedirects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [editingRedirect, setEditingRedirect] = useState<any>(null)

  const load = () => {
    setLoading(true)
    if (tab === 'settings') {
      adminSeoApi.settings().then((r) => {
        const list = r.data.results || []
        setSettings(list[0] || null)
      }).finally(() => setLoading(false))
    } else {
      adminSeoApi.redirects().then((r) => setRedirects(r.data.results || [])).finally(() => setLoading(false))
    }
  }

  useEffect(() => { load() }, [tab])

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (settings.id) await adminSeoApi.updateSettings(settings.id, settings)
      else await adminSeoApi.createSettings(settings)
      toast.success('Saved')
      load()
    } catch {
      toast.error('Save failed')
    }
  }

  const saveRedirect = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingRedirect.id) await adminSeoApi.updateRedirect(editingRedirect.id, editingRedirect)
      else await adminSeoApi.createRedirect(editingRedirect)
      toast.success('Saved')
      setEditingRedirect(null)
      load()
    } catch {
      toast.error('Save failed')
    }
  }

  const deleteRedirect = async (id: number) => {
    if (!confirm('Delete redirect?')) return
    await adminSeoApi.deleteRedirect(id)
    toast.success('Deleted')
    load()
  }

  const redirectCols = [
    { key: 'from_url', label: 'From' },
    { key: 'to_url', label: 'To' },
    { key: 'status_code', label: 'Code' },
    { key: 'is_active', label: 'Active', render: (r: any) => r.is_active ? '✓' : '✗' },
    {
      key: 'actions', label: 'Actions', render: (r: any) => (
        <div className="flex gap-2">
          <button onClick={() => setEditingRedirect({ ...r })} className="text-blue-600"><FiEdit /></button>
          <button onClick={() => deleteRedirect(r.id)} className="text-red-600"><FiTrash2 /></button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">SEO Management</h1>

      <div className="flex gap-2 border-b">
        {(['settings', 'redirects'] as Tab[]).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 capitalize ${tab === t ? 'border-b-2 border-primary-600 text-primary-600 font-semibold' : 'text-gray-600'}`}>{t}</button>
        ))}
      </div>

      {tab === 'settings' && settings && (
        <form onSubmit={saveSettings} className="bg-white p-6 rounded-lg shadow-sm space-y-4 max-w-3xl">
          <div><label className="label">Site Name</label><input className="input-field" value={settings.site_name || ''} onChange={(e) => setSettings({ ...settings, site_name: e.target.value })} /></div>
          <div><label className="label">Default Meta Title</label><input className="input-field" value={settings.default_meta_title || ''} onChange={(e) => setSettings({ ...settings, default_meta_title: e.target.value })} /></div>
          <div><label className="label">Default Meta Description</label><textarea className="input-field" value={settings.default_meta_description || ''} onChange={(e) => setSettings({ ...settings, default_meta_description: e.target.value })} /></div>
          <div><label className="label">Default Meta Keywords</label><input className="input-field" value={settings.default_meta_keywords || ''} onChange={(e) => setSettings({ ...settings, default_meta_keywords: e.target.value })} /></div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="label">Google Analytics</label><input className="input-field" value={settings.google_analytics_id || ''} onChange={(e) => setSettings({ ...settings, google_analytics_id: e.target.value })} /></div>
            <div><label className="label">Google Tag Manager</label><input className="input-field" value={settings.google_tag_manager_id || ''} onChange={(e) => setSettings({ ...settings, google_tag_manager_id: e.target.value })} /></div>
            <div><label className="label">Facebook Pixel</label><input className="input-field" value={settings.facebook_pixel_id || ''} onChange={(e) => setSettings({ ...settings, facebook_pixel_id: e.target.value })} /></div>
          </div>
          <div><label className="label">Robots.txt</label><textarea rows={6} className="input-field font-mono text-xs" value={settings.robots_txt || ''} onChange={(e) => setSettings({ ...settings, robots_txt: e.target.value })} /></div>
          <button type="submit" className="btn-primary">Save Settings</button>
        </form>
      )}

      {tab === 'settings' && !settings && !loading && (
        <button onClick={() => setSettings({ site_name: 'Enterprise Store', default_meta_title: '', default_meta_description: '', default_meta_keywords: '', robots_txt: 'User-agent: *\nAllow: /\n' })} className="btn-primary">Initialize SEO Settings</button>
      )}

      {tab === 'redirects' && (
        <>
          <div className="flex justify-end">
            <button onClick={() => setEditingRedirect({ from_url: '', to_url: '', status_code: 301, is_active: true })} className="btn-primary flex items-center gap-2"><FiPlus /> Add Redirect</button>
          </div>
          <DataTable columns={redirectCols} data={redirects} loading={loading} />
        </>
      )}

      <Modal isOpen={!!editingRedirect} onClose={() => setEditingRedirect(null)} title="Redirect">
        {editingRedirect && (
          <form onSubmit={saveRedirect} className="space-y-3">
            <div><label className="label">From URL</label><input required className="input-field" value={editingRedirect.from_url} onChange={(e) => setEditingRedirect({ ...editingRedirect, from_url: e.target.value })} /></div>
            <div><label className="label">To URL</label><input required className="input-field" value={editingRedirect.to_url} onChange={(e) => setEditingRedirect({ ...editingRedirect, to_url: e.target.value })} /></div>
            <div><label className="label">Status Code</label><select className="input-field" value={editingRedirect.status_code} onChange={(e) => setEditingRedirect({ ...editingRedirect, status_code: parseInt(e.target.value) })}><option value={301}>301 Permanent</option><option value={302}>302 Temporary</option></select></div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!editingRedirect.is_active} onChange={(e) => setEditingRedirect({ ...editingRedirect, is_active: e.target.checked })} /> Active</label>
            <div className="flex justify-end gap-2 border-t pt-3">
              <button type="button" onClick={() => setEditingRedirect(null)} className="btn-outline">Cancel</button>
              <button type="submit" className="btn-primary">Save</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}
