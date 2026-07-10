import { useEffect, useState } from 'react'
import { adminAuditApi } from '@/services/admin.api'
import DataTable from '@/components/admin/DataTable'
import { formatDateTime } from '@/utils/format'

export default function AdminAuditLogs() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [module, setModule] = useState('')
  const [action, setAction] = useState('')

  useEffect(() => {
    setLoading(true)
    const params: any = { page_size: 100 }
    if (module) params.module = module
    if (action) params.action = action
    adminAuditApi.logs(params).then((r) => setItems(r.data.results || [])).finally(() => setLoading(false))
  }, [module, action])

  const columns = [
    { key: 'created_at', label: 'Time', render: (l: any) => formatDateTime(l.created_at) },
    { key: 'user_email', label: 'User', render: (l: any) => l.user_email || 'anon' },
    { key: 'action', label: 'Action' },
    { key: 'module', label: 'Module' },
    { key: 'description', label: 'Description' },
    { key: 'ip_address', label: 'IP', render: (l: any) => l.ip_address || '-' },
  ]

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Audit Logs</h1>
      <div className="bg-white p-4 rounded-lg shadow-sm flex gap-3">
        <input placeholder="Filter by module..." value={module} onChange={(e) => setModule(e.target.value)} className="input-field max-w-xs" />
        <input placeholder="Filter by action..." value={action} onChange={(e) => setAction(e.target.value)} className="input-field max-w-xs" />
      </div>
      <DataTable columns={columns} data={items} loading={loading} />
    </div>
  )
}
