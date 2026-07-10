import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { orderApi } from '@/services/order.api'
import { formatPrice, formatDateTime } from '@/utils/format'
import Loading from '@/components/common/Loading'

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    orderApi.list()
      .then((r) => setOrders(r.data.data || r.data.results || r.data))
      .catch((err) => console.error("Order fetch error", err))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loading />

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>

      {orders.length === 0 ? (
        <div className="bg-white rounded-xl p-10 text-center border border-gray-100 shadow-sm">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
            📦
          </div>
          <h2 className="text-lg font-bold text-gray-800">No orders yet</h2>
          <p className="text-gray-500 mt-2 mb-6">Looks like you haven't made your first purchase yet.</p>
          <Link to="/products" className="btn-primary inline-flex">Start Shopping</Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-500 border-b border-gray-100">
                <tr>
                  <th className="py-4 px-6 font-semibold">Order #</th>
                  <th className="py-4 px-6 font-semibold">Date</th>
                  <th className="py-4 px-6 font-semibold">Total Amount</th>
                  <th className="py-4 px-6 font-semibold">Status</th>
                  <th className="py-4 px-6 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {orders.map((o) => {
                  // 🔴 BULLETPROOF TAX REMOVAL (Subtotal - Discount + Shipping)
                  const subtotal = parseFloat(o.subtotal || 0)
                  const discount = parseFloat(o.discount || o.discount_amount || 0)
                  const shipping = parseFloat(o.shipping_cost || 0)
                  const actualTotal = (subtotal - discount) + shipping

                  return (
                    <tr key={o.id} className="hover:bg-gray-50 transition">
                      <td className="py-4 px-6 font-bold text-gray-900">#{o.order_number}</td>
                      <td className="py-4 px-6 text-gray-600">{formatDateTime(o.created_at)}</td>
                      <td className="py-4 px-6 font-bold text-primary-700">{formatPrice(actualTotal)}</td>
                      <td className="py-4 px-6">
                        <span className="bg-blue-50 text-blue-700 font-bold px-3 py-1 rounded-full text-xs capitalize border border-blue-100">
                          {o.order_status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <Link to={`/dashboard/orders/${o.id}`} className="text-primary-600 font-bold hover:text-primary-800 hover:underline">
                          View Details
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}