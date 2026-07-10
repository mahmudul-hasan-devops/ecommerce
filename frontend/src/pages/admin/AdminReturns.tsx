import { useEffect, useState } from 'react'
import { adminReturnApi } from '@/services/admin.api'
import DataTable from '@/components/admin/DataTable'
import { formatDate } from '@/utils/format'
import { FiCheck, FiX } from 'react-icons/fi'
import toast from 'react-hot-toast'

export default function AdminReturns() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    adminReturnApi.list().then((r) => setItems(r.data.results || [])).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const approve = async (id: number) => {
    const notes = prompt('Admin notes (optional):') || ''
    await adminReturnApi.approve(id, notes)
    toast.success('Return approved')
    load()
  }

  const reject = async (id: number) => {
    const notes = prompt('Reason for rejection:') || ''
    await adminReturnApi.reject(id, notes)
    toast.success('Return rejected')
    load()
  }

  const columns = [
    { key: 'order_number', label: 'Order' },
    { key: 'reason', label: 'Reason', render: (r: any) => <span className="capitalize">{r.reason.replace(/_/g, ' ')}</span> },
    { key: 'description', label: 'Description', render: (r: any) => <span className="line-clamp-2 text-xs">{r.description || '-'}</span> },
    { key: 'status', label: 'Status', render: (r: any) => <span className="capitalize text-xs px-2 py-1 bg-gray-100 rounded">{r.status.replace(/_/g, ' ')}</span> },
    { key: 'created_at', label: 'Requested', render: (r: any) => formatDate(r.created_at) },
    {
      key: 'actions', label: 'Actions', render: (r: any) => (
        <div className="flex gap-2">
          {['requested', 'under_review'].includes(r.status) && (
            <>
              <button onClick={() => approve(r.id)} className="text-green-600" title="Approve"><FiCheck /></button>
              <button onClick={() => reject(r.id)} className="text-red-600" title="Reject"><FiX /></button>
            </>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Return Requests</h1>
      <DataTable columns={columns} data={items} loading={loading} />
    </div>
  )
}
