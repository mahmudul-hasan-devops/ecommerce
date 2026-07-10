import { useEffect, useState } from 'react'
import { adminPaymentApi } from '@/services/admin.api'
import DataTable from '@/components/admin/DataTable'
import StatusBadge from '@/components/admin/StatusBadge'
import { formatPrice, formatDateTime } from '@/utils/format'

export default function AdminPayments() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('')
  const [gateway, setGateway] = useState('')

  useEffect(() => {
    setLoading(true)
    const params: any = { page_size: 50 }
    if (status) params.status = status
    if (gateway) params.gateway = gateway
    adminPaymentApi.list(params).then((r) => setItems(r.data.results || [])).finally(() => setLoading(false))
  }, [status, gateway])

  const columns = [
    { key: 'order_number', label: 'Order' },
    { key: 'gateway', label: 'Gateway', render: (p: any) => <span className="capitalize">{p.gateway}</span> },
    { key: 'transaction_id', label: 'Transaction ID', render: (p: any) => p.transaction_id || p.gateway_transaction_id || '-' },
    { key: 'amount', label: 'Amount', render: (p: any) => `${p.currency} ${formatPrice(p.amount).replace('৳', '')}` },
    { key: 'status', label: 'Status', render: (p: any) => <StatusBadge status={p.status} type="payment" /> },
    { key: 'paid_at', label: 'Paid At', render: (p: any) => p.paid_at ? formatDateTime(p.paid_at) : '-' },
    { key: 'created_at', label: 'Created', render: (p: any) => formatDateTime(p.created_at) },
  ]

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Payments</h1>
      <div className="bg-white p-4 rounded-lg shadow-sm flex gap-3 flex-wrap">
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field max-w-xs">
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="paid">Paid</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
        <select value={gateway} onChange={(e) => setGateway(e.target.value)} className="input-field max-w-xs">
          <option value="">All Gateways</option>
          <option value="stripe">Stripe</option>
          <option value="sslcommerz">SSLCommerz</option>
          <option value="bkash">bKash</option>
          <option value="nagad">Nagad</option>
          <option value="rocket">Rocket</option>
          <option value="cod">COD</option>
        </select>
      </div>
      <DataTable columns={columns} data={items} loading={loading} />
    </div>
  )
}
