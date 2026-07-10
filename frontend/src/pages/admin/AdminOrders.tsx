import { useEffect, useState } from 'react'
import { adminOrderApi } from '@/services/admin.api'
import DataTable from '@/components/admin/DataTable'
import StatusBadge from '@/components/admin/StatusBadge'
import Modal from '@/components/admin/Modal'
import { formatPrice, formatDateTime } from '@/utils/format'
import toast from 'react-hot-toast'

const ORDER_STATUSES = [
  'pending', 'confirmed', 'processing', 'packed', 'shipped',
  'out_for_delivery', 'delivered', 'cancelled', 'returned', 'refunded',
]

export default function AdminOrders() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [selectedOrder, setSelectedOrder] = useState<any>(null)
  const [newStatus, setNewStatus] = useState('')
  const [remarks, setRemarks] = useState('')

  const load = () => {
    setLoading(true)
    const params: any = { page_size: 50 }
    if (status) params.order_status = status
    if (search) params.search = search
    adminOrderApi.list(params).then((r) => setOrders(r.data.results || r.data.data || r.data || [])).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [status, search])

  const openDetail = async (order: any) => {
    try {
      const { data } = await adminOrderApi.detail(order.id)
      const orderData = data.data || data
      setSelectedOrder(orderData)
      setNewStatus(orderData.order_status)
      setRemarks('')
    } catch (err) {
      toast.error('Failed to load order details')
    }
  }

  const handleUpdateStatus = async () => {
    if (!selectedOrder) return
    try {
      await adminOrderApi.updateStatus(selectedOrder.id, { status: newStatus, remarks })
      toast.success('Status updated successfully')
      setSelectedOrder(null)
      load()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Update failed')
    }
  }

  // 🔴 DEEP IDENTIFIED: Universal Customer Name Extractor
  const extractCustomerName = (o: any) => {
    if (!o) return 'Guest'
    
    // 1. Try to read from shipping address
    if (o.shipping_address) {
      if (typeof o.shipping_address === 'string') {
        try {
          const parsed = JSON.parse(o.shipping_address)
          if (parsed.full_name) return parsed.full_name
          if (parsed.email) return parsed.email
        } catch (e) {
          // If it's just a raw string like "John Doe, Dhaka"
          return o.shipping_address.split(',')[0] 
        }
      } else if (typeof o.shipping_address === 'object') {
        if (o.shipping_address.full_name) return o.shipping_address.full_name
        if (o.shipping_address.email) return o.shipping_address.email
      }
    }

    // 2. Try customer object
    if (o.customer && typeof o.customer === 'object') {
      if (o.customer.full_name) return o.customer.full_name
      if (o.customer.first_name) return `${o.customer.first_name} ${o.customer.last_name || ''}`.trim()
      if (o.customer.email) return o.customer.email.split('@')[0]
    }

    // 3. Fallback to direct fields
    if (o.customer_name) return o.customer_name
    if (o.customer_email) return o.customer_email.split('@')[0]
    
    return 'Guest'
  }

  // 🔴 FAIL-SAFE TOTAL CALCULATOR (Prevents showing 0)
  const calculateTrueTotal = (o: any) => {
    if (!o) return 0
    
    const subtotal = parseFloat(o.subtotal || 0)
    const discount = parseFloat(o.discount || o.discount_amount || 0)
    const shipping = parseFloat(o.shipping_cost || 0)
    
    const calculatedTotal = (subtotal - discount) + shipping
    
    // If our calculation results in 0 (due to missing subtotal fields), 
    // we fallback to the raw grand_total but still subtract tax if possible.
    if (calculatedTotal <= 0) {
      const rawTotal = parseFloat(o.grand_total || o.total || 0)
      const tax = parseFloat(o.tax || o.tax_amount || o.total_tax || 0)
      const fallbackTotal = rawTotal - tax
      return fallbackTotal > 0 ? fallbackTotal : rawTotal
    }
    
    return calculatedTotal
  }

  const columns = [
    { key: 'order_number', label: 'Order #', render: (o: any) => <span className="font-bold text-gray-800">{o.order_number}</span> },
    { key: 'created_at', label: 'Date', render: (o: any) => <span className="text-gray-600">{formatDateTime(o.created_at)}</span> },
    { key: 'customer', label: 'Customer', render: (o: any) => <span className="font-semibold text-gray-800">{extractCustomerName(o)}</span> },
    { key: 'grand_total', label: 'Total', render: (o: any) => <span className="font-bold text-primary-700">{formatPrice(calculateTrueTotal(o))}</span> },
    { key: 'payment_status', label: 'Pay Status', render: (o: any) => <StatusBadge status={o.payment_status} type="payment" /> },
    { key: 'order_status', label: 'Status', render: (o: any) => <StatusBadge status={o.order_status} type="order" /> },
  ]

  return (
    <div className="space-y-4 pb-10">
      <h1 className="text-2xl font-bold text-gray-900">Orders Management</h1>

      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex gap-3 flex-wrap items-center">
        <input placeholder="Search order # or email..." value={search} onChange={(e) => setSearch(e.target.value)} className="input-field max-w-sm bg-gray-50 border-gray-200" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field max-w-xs bg-gray-50 border-gray-200 font-semibold text-gray-700">
          <option value="">All Statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s} className="capitalize">{s.replace(/_/g, ' ')}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <DataTable columns={columns} data={orders} loading={loading} onRowClick={openDetail} />
      </div>

      <Modal isOpen={!!selectedOrder} onClose={() => setSelectedOrder(null)} title={`Order Details: ${selectedOrder?.order_number}`} size="xl">
        {selectedOrder && (
          <div className="space-y-6 max-h-[75vh] overflow-y-auto pr-2 pb-4 custom-scrollbar mt-2">
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <h3 className="font-bold text-xs text-gray-500 uppercase tracking-wider mb-1">Customer Info</h3>
                <p className="font-semibold text-gray-900">{extractCustomerName(selectedOrder)}</p>
                <p className="text-sm text-gray-600 truncate">{selectedOrder.customer_email || 'No email'}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <h3 className="font-bold text-xs text-gray-500 uppercase tracking-wider mb-1">Shipping Address</h3>
                <p className="text-sm text-gray-800 leading-snug">
                  {typeof selectedOrder.shipping_address === 'string' ? JSON.parse(selectedOrder.shipping_address).address_line : selectedOrder.shipping_address?.address_line}<br/>
                  {typeof selectedOrder.shipping_address === 'string' ? JSON.parse(selectedOrder.shipping_address).city : selectedOrder.shipping_address?.city}
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <h3 className="font-bold text-xs text-gray-500 uppercase tracking-wider mb-1">Payment Details</h3>
                <p className="font-bold text-gray-900 capitalize">{selectedOrder.payment_method?.replace(/_/g, ' ')}</p>
                <div className="mt-1"><StatusBadge status={selectedOrder.payment_status} type="payment" /></div>
              </div>
              <div className="bg-primary-50 p-4 rounded-xl border border-primary-100 flex flex-col justify-center items-center text-center">
                <h3 className="font-bold text-xs text-primary-600 uppercase tracking-wider mb-1">Total Value</h3>
                <p className="text-2xl font-black text-primary-700">{formatPrice(calculateTrueTotal(selectedOrder))}</p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="bg-gray-50 px-4 py-3 border-b border-gray-100">
                <h3 className="font-bold text-gray-800">Purchased Items ({selectedOrder.items?.length || 0})</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-white text-gray-500 border-b border-gray-100">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Product Details</th>
                      <th className="py-3 px-4 font-semibold text-center">Qty</th>
                      <th className="py-3 px-4 font-semibold text-right">Unit Price</th>
                      <th className="py-3 px-4 font-semibold text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {selectedOrder.items?.map((it: any) => {
                      const variantText = it.variant_name || it.variant_details?.name || it.variant?.variant_name || null
                      return (
                        <tr key={it.id} className="hover:bg-gray-50 transition">
                          <td className="py-3 px-4">
                            <p className="font-semibold text-gray-900">{it.product_name}</p>
                            {variantText && (
                              <span className="inline-block bg-purple-100 text-purple-700 border border-purple-200 text-[10px] uppercase font-bold px-2 py-0.5 rounded mt-1">
                                Variant: {variantText}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-center font-bold text-gray-700">{it.quantity}</td>
                          <td className="py-3 px-4 text-right text-gray-600">{formatPrice(it.price || it.unit_price)}</td>
                          <td className="py-3 px-4 text-right font-bold text-gray-900">{formatPrice(it.total_price || it.line_total)}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                <h3 className="font-bold text-gray-800 border-b pb-2 mb-4">Order Timeline</h3>
                {selectedOrder.status_history && selectedOrder.status_history.length > 0 ? (
                  <div className="space-y-3">
                    {selectedOrder.status_history.map((h: any, index: number) => (
                      <div key={h.id} className="flex gap-4 relative">
                        {index !== selectedOrder.status_history.length - 1 && <div className="absolute left-1.5 top-5 bottom-[-12px] w-0.5 bg-gray-200"></div>}
                        <div className="w-3 h-3 rounded-full bg-primary-500 mt-1 relative z-10 ring-4 ring-white"></div>
                        <div className="flex-1 pb-2">
                          <p className="font-bold text-sm text-gray-900 capitalize">{h.status.replace(/_/g, ' ')}</p>
                          <p className="text-xs text-gray-500">{formatDateTime(h.created_at)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : <p className="text-sm text-gray-500">No timeline data.</p>}
              </div>

              <div className="space-y-4">
                <div className="bg-gray-50 rounded-xl border border-gray-200 p-5">
                  <h3 className="font-bold text-gray-800 border-b pb-2 mb-3">Billing Summary</h3>
                  <div className="text-sm space-y-2 text-gray-600">
                    <div className="flex justify-between"><span>Subtotal</span><span className="font-medium text-gray-800">{formatPrice(selectedOrder.subtotal)}</span></div>
                    {parseFloat(selectedOrder.discount || 0) > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatPrice(selectedOrder.discount)}</span></div>}
                    <div className="flex justify-between"><span>Shipping</span><span className="font-medium text-gray-800">{formatPrice(selectedOrder.shipping_cost)}</span></div>

                    <div className="flex justify-between font-extrabold text-lg text-primary-700 border-t border-gray-200 pt-3 mt-1">
                      <span>Grand Total</span>
                      <span>{formatPrice(calculateTrueTotal(selectedOrder))}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
                  <h3 className="font-bold text-gray-800 mb-3">Update Order Status</h3>
                  <div className="flex flex-col gap-3">
                    <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="input-field bg-gray-50 font-semibold capitalize text-primary-700">
                      {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                    </select>
                    <button onClick={handleUpdateStatus} className="btn-primary w-full">Update Status</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}