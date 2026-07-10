import { useEffect, useState } from 'react'
import { adminAnalyticsApi } from '@/services/admin.api'
import { formatPrice } from '@/utils/format'

export default function AdminAnalytics() {
  const [days, setDays] = useState(30)
  const [salesTrend, setSalesTrend] = useState<any[]>([])
  const [topProducts, setTopProducts] = useState<any[]>([])
  const [topCustomers, setTopCustomers] = useState<any[]>([])
  const [gateways, setGateways] = useState<any[]>([])

  useEffect(() => {
    // 🔴 Safe Extractor Helper
    const extractArray = (res: any) => {
      if (Array.isArray(res.data)) return res.data
      if (Array.isArray(res.data?.results)) return res.data.results
      if (Array.isArray(res.data?.data)) return res.data.data
      
      // If it's an object, try to convert it to an array safely
      if (typeof res.data === 'object' && res.data !== null) {
        if (Array.isArray(Object.values(res.data))) {
          // If it's something like { gateway_name: amount }
          if (typeof Object.values(res.data)[0] !== 'object') {
            return Object.entries(res.data).map(([gateway, total]) => ({ gateway, total }))
          }
          return Object.values(res.data)
        }
      }
      return []
    }

    // Fetch data with safe catch blocks
    adminAnalyticsApi.salesTrend(days)
      .then((r) => setSalesTrend(extractArray(r)))
      .catch(() => setSalesTrend([]))

    adminAnalyticsApi.topProducts(20)
      .then((r) => setTopProducts(extractArray(r)))
      .catch(() => setTopProducts([]))

    adminAnalyticsApi.topCustomers(20)
      .then((r) => setTopCustomers(extractArray(r)))
      .catch(() => setTopCustomers([]))

    adminAnalyticsApi.revenueByGateway()
      .then((r) => setGateways(extractArray(r)))
      .catch(() => setGateways([]))
      
  }, [days])

  // Safe Math Calculations
  const totalRevenue = Array.isArray(salesTrend) ? salesTrend.reduce((s, d) => s + (parseFloat(d.revenue) || 0), 0) : 0
  const totalOrders = Array.isArray(salesTrend) ? salesTrend.reduce((s, d) => s + (parseInt(d.orders) || 0), 0) : 0
  const avgOrder = totalOrders > 0 ? totalRevenue / totalOrders : 0
  const maxRevenue = Array.isArray(salesTrend) && salesTrend.length > 0 ? Math.max(...salesTrend.map((s) => parseFloat(s.revenue) || 0), 1) : 1

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
        <div className="bg-white p-1 rounded-lg border border-gray-200 shadow-sm">
          <select 
            value={days} 
            onChange={(e) => setDays(parseInt(e.target.value))} 
            className="input-field border-none bg-transparent font-semibold text-primary-700 outline-none cursor-pointer"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
            <option value={365}>Last year</option>
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-green-50 rounded-full opacity-50 pointer-events-none"></div>
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Total Revenue</p>
          <p className="text-3xl font-extrabold text-gray-900 mt-2">{formatPrice(totalRevenue)}</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-50 rounded-full opacity-50 pointer-events-none"></div>
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Total Orders</p>
          <p className="text-3xl font-extrabold text-gray-900 mt-2">{totalOrders}</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-purple-50 rounded-full opacity-50 pointer-events-none"></div>
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Average Order Value</p>
          <p className="text-3xl font-extrabold text-gray-900 mt-2">{formatPrice(avgOrder)}</p>
        </div>
      </div>

      {/* Sales Trend Chart */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
        <h2 className="text-lg font-bold text-gray-800 mb-6">Sales Trend</h2>
        
        {salesTrend.length > 0 ? (
          <div className="flex items-end gap-1.5 h-64 overflow-x-auto custom-scrollbar pb-2">
            {salesTrend.map((s, idx) => (
              <div 
                key={s.date || idx} 
                className="flex-1 min-w-[20px] flex flex-col items-center gap-2 group relative"
              >
                {/* Tooltip on hover */}
                <div className="absolute -top-12 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap pointer-events-none z-10">
                  {s.date}: {formatPrice(s.revenue)} ({s.orders} orders)
                </div>
                
                <div 
                  className="w-full bg-primary-200 hover:bg-primary-500 rounded-t-sm transition-colors duration-300" 
                  style={{ height: `${((parseFloat(s.revenue) || 0) / maxRevenue) * 100}%`, minHeight: '4px' }} 
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center text-gray-400 bg-gray-50 rounded-lg border border-dashed">
            No sales data available for this period.
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <h2 className="text-lg font-bold text-gray-800 mb-4">Top Selling Products</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="border-b-2 border-gray-100 text-gray-500">
                <tr>
                  <th className="py-3 font-semibold w-10">#</th>
                  <th className="py-3 font-semibold">Product Name</th>
                  <th className="py-3 font-semibold text-center">Qty Sold</th>
                  <th className="py-3 font-semibold text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {topProducts.length > 0 ? topProducts.map((p, i) => (
                  <tr key={p.product_id || i} className="hover:bg-gray-50 transition">
                    <td className="py-3 font-bold text-gray-400">{i + 1}</td>
                    <td className="py-3 font-medium text-gray-800 line-clamp-1">{p.product_name || p.name}</td>
                    <td className="py-3 text-center bg-gray-50 rounded font-semibold text-gray-700">{p.qty_sold || p.total_sold || 0}</td>
                    <td className="py-3 text-right font-bold text-green-600">{formatPrice(p.revenue || p.total_revenue || 0)}</td>
                  </tr>
                )) : (
                  <tr><td colSpan={4} className="py-8 text-center text-gray-400">No products sold yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Customers */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <h2 className="text-lg font-bold text-gray-800 mb-4">Top Customers</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="border-b-2 border-gray-100 text-gray-500">
                <tr>
                  <th className="py-3 font-semibold w-10">#</th>
                  <th className="py-3 font-semibold">Customer Email</th>
                  <th className="py-3 font-semibold text-center">Orders</th>
                  <th className="py-3 font-semibold text-right">Total Spent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {topCustomers.length > 0 ? topCustomers.map((c, i) => (
                  <tr key={c.customer_id || i} className="hover:bg-gray-50 transition">
                    <td className="py-3 font-bold text-gray-400">{i + 1}</td>
                    <td className="py-3 font-medium text-gray-800">{c.email || c.customer_email || 'Guest'}</td>
                    <td className="py-3 text-center font-semibold text-blue-600">{c.order_count || c.total_orders || 0}</td>
                    <td className="py-3 text-right font-bold text-gray-900">{formatPrice(c.total_spent || c.revenue || 0)}</td>
                  </tr>
                )) : (
                  <tr><td colSpan={4} className="py-8 text-center text-gray-400">No customer data yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Revenue by Gateway */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
        <h2 className="text-lg font-bold text-gray-800 mb-6">Revenue by Payment Gateway</h2>
        
        {gateways.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {gateways.map((g, idx) => (
              <div key={g.gateway || idx} className="border border-gray-100 bg-gray-50 rounded-xl p-5 hover:border-primary-200 hover:shadow-md transition">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                  {g.gateway || 'Unknown'}
                </p>
                <p className="text-2xl font-extrabold text-gray-900">
                  {formatPrice(g.total || g.amount || 0)}
                </p>
                <p className="text-xs font-medium text-gray-400 mt-2">
                  <span className="bg-white px-2 py-0.5 rounded shadow-sm border">{g.count || g.transactions || 0} TXNs</span>
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 bg-gray-50 border border-dashed rounded-xl text-gray-400">
            No payment gateway data available.
          </div>
        )}
      </div>
    </div>
  )
}