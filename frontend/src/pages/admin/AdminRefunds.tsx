import { useEffect, useState } from 'react'
import { adminRefundApi } from '@/services/admin.api'
import DataTable from '@/components/admin/DataTable'
import { formatPrice, formatDate } from '@/utils/format'
import { FiCheck, FiPlay } from 'react-icons/fi'
import toast from 'react-hot-toast'

export default function AdminRefunds() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    adminRefundApi.list().then((r) => setItems(r.data.results || [])).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const approve = async (id: number) => {
    await adminRefundApi.approve(id)
    toast.success('Refund approved')
    load()
  }

  const process = async (id: number) => {
    try {
      await adminRefundApi.process(id)
      toast.success('Refund processed')
      load()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Process failed')
    }
  }

  const columns = [
    { key: 'order', label: 'Order ID' },
    { key: 'amount', label: 'Amount', render: (r: any) => formatPrice(r.amount) },
    { key: 'reason', label: 'Reason' },
    { key: 'status', label: 'Status', render: (r: any) => <span className="capitalize text-xs px-2 py-1 bg-gray-100 rounded">{r.status}</span> },
    { key: 'created_at', label: 'Requested', render: (r: any) => formatDate(r.created_at) },
    {
      key: 'actions', label: 'Actions', render: (r: any) => (
        <div className="flex gap-2">
          {r.status === 'requested' && <button onClick={() => approve(r.id)} className="text-green-600" title="Approve"><FiCheck /></button>}
          {r.status === 'approved' && <button onClick={() => process(r.id)} className="text-blue-600" title="Process"><FiPlay /></button>}
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Refunds</h1>
      <DataTable columns={columns} data={items} loading={loading} />
    </div>
  )
}
