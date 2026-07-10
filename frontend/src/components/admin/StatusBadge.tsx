interface StatusBadgeProps {
  status: string
  type?: 'order' | 'payment' | 'general'
}

export default function StatusBadge({ status, type = 'general' }: StatusBadgeProps) {
  const orderColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    processing: 'bg-blue-100 text-blue-800',
    packed: 'bg-indigo-100 text-indigo-800',
    shipped: 'bg-purple-100 text-purple-800',
    out_for_delivery: 'bg-purple-100 text-purple-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
    returned: 'bg-gray-100 text-gray-800',
    refunded: 'bg-gray-100 text-gray-800',
  }

  const paymentColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    processing: 'bg-blue-100 text-blue-800',
    paid: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
    refunded: 'bg-gray-100 text-gray-800',
  }

  const colors = type === 'order' ? orderColors : type === 'payment' ? paymentColors : {}
  const cls = colors[status] || 'bg-gray-100 text-gray-800'

  return (
    <span className={`inline-block px-2 py-1 rounded text-xs font-medium capitalize ${cls}`}>
      {status.replace(/_/g, ' ')}
    </span>
  )
}
