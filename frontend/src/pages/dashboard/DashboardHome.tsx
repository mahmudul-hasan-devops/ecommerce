import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { orderApi } from '@/services/order.api'
import { notificationApi } from '@/services/profile.api'
import { formatPrice, formatDate } from '@/utils/format'
import { useAuth } from '@/hooks/useAuth'

export default function DashboardHomePage() {
  const { user } = useAuth()
  const [orders, setOrders] = useState<any[]>([])
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    orderApi.list({ page_size: 5 }).then((r) => setOrders(r.data.results || [])).catch(() => {})
    notificationApi.unreadCount().then((r) => setUnread(r.data.data?.count || 0)).catch(() => {})
  }, [])

  return (
    <div className="space-y-6">
      <div className="card p-6">
        <h1 className="text-xl font-bold">Welcome, {user?.email.split('@')[0]}</h1>
        <p className="text-sm text-gray-500">Here is a summary of your recent activity.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link to="/dashboard/orders" className="card p-4 hover:shadow-md">
          <p className="text-sm text-gray-500">Total Orders</p>
          <p className="text-2xl font-bold">{orders.length}</p>
        </Link>
        <Link to="/dashboard/notifications" className="card p-4 hover:shadow-md">
          <p className="text-sm text-gray-500">Unread Notifications</p>
          <p className="text-2xl font-bold">{unread}</p>
        </Link>
        <Link to="/wishlist" className="card p-4 hover:shadow-md">
          <p className="text-sm text-gray-500">Wishlist</p>
          <p className="text-2xl font-bold">→</p>
        </Link>
        <Link to="/dashboard/addresses" className="card p-4 hover:shadow-md">
          <p className="text-sm text-gray-500">Addresses</p>
          <p className="text-2xl font-bold">→</p>
        </Link>
      </div>

      <div className="card p-6">
        <div className="flex justify-between mb-4">
          <h2 className="text-lg font-semibold">Recent Orders</h2>
          <Link to="/dashboard/orders" className="text-sm text-primary-600 hover:underline">View all →</Link>
        </div>
        {orders.length === 0 ? (
          <p className="text-gray-500 text-sm">No orders yet.</p>
        ) : (
          <div className="space-y-2">
            {orders.map((o) => (
              <Link key={o.id} to={`/dashboard/orders/${o.id}`} className="block border rounded p-3 hover:bg-gray-50">
                <div className="flex justify-between text-sm">
                  <div>
                    <p className="font-medium">{o.order_number}</p>
                    <p className="text-gray-500">{formatDate(o.created_at)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{formatPrice(o.grand_total)}</p>
                    <p className="text-xs px-2 py-1 rounded bg-gray-100 inline-block">{o.order_status}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
