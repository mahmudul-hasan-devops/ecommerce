import { useEffect, useState } from 'react'
import { adminNewsletterApi } from '@/services/admin.api'
import DataTable from '@/components/admin/DataTable'
import { formatDate } from '@/utils/format'

export default function AdminNewsletter() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminNewsletterApi.subscribers()
      .then((r) => setItems(r.data.results || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }, [])

  const exportCSV = () => {
    const csv = ['Email,Active,Subscribed At', ...items.map((s) => `${s.email},${s.is_active},${s.created_at}`)].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'newsletter-subscribers.csv'
    a.click()
  }

  const columns = [
    { key: 'email', label: 'Email' },
    { key: 'is_active', label: 'Active', render: (s: any) => s.is_active ? '✓' : '✗' },
    { key: 'created_at', label: 'Subscribed At', render: (s: any) => formatDate(s.created_at) },
  ]

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Newsletter Subscribers</h1>
        <div className="flex gap-3">
          <div className="bg-white px-4 py-2 rounded-lg shadow-sm">
            <span className="text-sm text-gray-500">Total: </span>
            <span className="font-bold">{items.length}</span>
          </div>
          <button onClick={exportCSV} className="btn-primary">Export CSV</button>
        </div>
      </div>
      <DataTable columns={columns} data={items} loading={loading} />
    </div>
  )
}
