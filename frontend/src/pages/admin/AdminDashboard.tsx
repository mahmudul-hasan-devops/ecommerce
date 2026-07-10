import { useEffect, useState } from 'react'
import { adminAnalyticsApi } from '@/services/admin.api'
import { formatPrice } from '@/utils/format'
import { FiDollarSign, FiShoppingBag, FiUsers, FiPackage, FiTrendingUp, FiAlertCircle, FiCreditCard, FiAward } from 'react-icons/fi'

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true)
  const [kpis, setKpis] = useState<any>({})
  const [salesTrend, setSalesTrend] = useState<any[]>([])
  const [topProducts, setTopProducts] = useState<any[]>([])
  const [topCustomers, setTopCustomers] = useState<any[]>([])
  const [gateways, setGateways] = useState<any[]>([])

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [kpiRes, trendRes, prodRes, custRes, gateRes] = await Promise.allSettled([
          adminAnalyticsApi.dashboardKpis().catch(() => ({ data: {} })),
          adminAnalyticsApi.salesTrend(30).catch(() => ({ data: [] })),
          adminAnalyticsApi.topProducts(5).catch(() => ({ data: [] })),
          adminAnalyticsApi.topCustomers(5).catch(() => ({ data: [] })),
          adminAnalyticsApi.revenueByGateway().catch(() => ({ data: [] }))
        ])

        // 🟢 SMART DATA EXTRACTORS (No more missing fields)
        const getObj = (res: any) => res.value?.data?.data || res.value?.data || {}
        const getArr = (res: any) => {
          const d = res.value?.data?.results || res.value?.data?.data || res.value?.data || []
          return Array.isArray(d) ? d : []
        }
        const getGatewayArr = (res: any) => {
          const d = res.value?.data?.results || res.value?.data?.data || res.value?.data || []
          if (Array.isArray(d)) return d
          if (typeof d === 'object' && d !== null) {
            return Object.entries(d).map(([key, val]: any) => ({
              gateway: key,
              total: typeof val === 'object' ? val.total : val,
              count: typeof val === 'object' ? val.count : 0
            }))
          }
          return []
        }

        setKpis(getObj(kpiRes))
        setSalesTrend(getArr(trendRes))
        setTopProducts(getArr(prodRes))
        setTopCustomers(getArr(custRes))
        setGateways(getGatewayArr(gateRes))
      } catch (err) {
        console.error("Dashboard Load Error:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  // 🟢 SAFE MATH CALCULATIONS (Fixes NaN and undefined errors)
  const safeFloat = (val: any) => {
    const num = parseFloat(val)
    return isNaN(num) ? 0 : num
  }
  
  const safeInt = (val: any) => {
    const num = parseInt(val, 10)
    return isNaN(num) ? 0 : num
  }

  // Smart KPI mappings (Handles different potential backend field names)
  const todayRevenue = safeFloat(kpis.today_revenue || kpis.daily_revenue || kpis.revenue_today || 0)
  const todayOrders = safeInt(kpis.today_orders || kpis.daily_orders || kpis.orders_today || 0)
  const pendingOrders = safeInt(kpis.pending_orders || kpis.orders_pending || 0)
  const processingOrders = safeInt(kpis.processing_orders || kpis.orders_processing || 0)
  const totalCustomers = safeInt(kpis.total_customers || kpis.customers_count || 0)
  const totalProducts = safeInt(kpis.total_products || kpis.products_count || 0)
  const monthRevenue = safeFloat(kpis.month_revenue || kpis.monthly_revenue || 0)
  const aov = safeFloat(kpis.aov || kpis.average_order_value || (todayOrders > 0 ? todayRevenue / todayOrders : 0))

  const cards = [
    { icon: <FiDollarSign size={24} />, label: "Today's Revenue", value: formatPrice(todayRevenue), color: 'bg-green-500', shadow: 'shadow-green-100' },
    { icon: <FiShoppingBag size={24} />, label: "Today's Orders", value: todayOrders, color: 'bg-blue-500', shadow: 'shadow-blue-100' },
    { icon: <FiAlertCircle size={24} />, label: 'Pending Orders', value: pendingOrders, color: 'bg-orange-500', shadow: 'shadow-orange-100' },
    { icon: <FiPackage size={24} />, label: 'Processing Orders', value: processingOrders, color: 'bg-indigo-500', shadow: 'shadow-indigo-100' },
    { icon: <FiUsers size={24} />, label: 'Total Customers', value: totalCustomers, color: 'bg-purple-500', shadow: 'shadow-purple-100' },
    { icon: <FiAward size={24} />, label: 'Total Products', value: totalProducts, color: 'bg-pink-500', shadow: 'shadow-pink-100' },
    { icon: <FiTrendingUp size={24} />, label: 'Monthly Revenue', value: formatPrice(monthRevenue), color: 'bg-teal-500', shadow: 'shadow-teal-100' },
    { icon: <FiCreditCard size={24} />, label: 'Avg. Order Value', value: formatPrice(aov), color: 'bg-cyan-500', shadow: 'shadow-cyan-100' },
  ]

  // Chart Logic
  const maxRevenue = salesTrend.length > 0 ? Math.max(...salesTrend.map((s) => safeFloat(s.revenue || s.total_revenue || s.total || 0)), 1) : 1

  return (
    <div className="space-y-6 pb-10">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
      </div>

      {/* 🔴 KPI CARDS SECTION */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        {cards.map((c, i) => (
          <div key={i} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
            <div className={`absolute -right-6 -top-6 w-24 h-24 ${c.color} opacity-10 rounded-full group-hover:scale-150 transition-transform duration-500`}></div>
            <div className="flex items-center gap-4 relative z-10">
              <div className={`${c.color} text-white p-3.5 rounded-xl shadow-md ${c.shadow}`}>
                {c.icon}
              </div>
              <div>
                <p className="text-xs md:text-sm font-semibold text-gray-500 tracking-wide uppercase">{c.label}</p>
                <p className="text-xl md:text-2xl font-extrabold text-gray-900 mt-0.5">{c.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 🔴 SALES TREND CHART */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-3">
          <h2 className="text-lg font-extrabold text-gray-800">Sales Trend (Last 30 Days)</h2>
          <span className="text-xs font-bold bg-primary-50 text-primary-700 px-3 py-1 rounded-full">Daily Revenue</span>
        </div>
        
        {salesTrend.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-gray-400 bg-gray-50 rounded-xl border border-dashed border-gray-200">
            No sales data available for the selected period.
          </div>
        ) : (
          <div className="flex items-end gap-1.5 h-56 overflow-x-auto custom-scrollbar pb-2 pt-10">
            {salesTrend.map((s, index) => {
              const rev = safeFloat(s.revenue || s.total_revenue || s.total || 0)
              const ord = safeInt(s.orders || s.total_orders || s.count || 0)
              const dateLabel = s.date || s.day || `Day ${index + 1}`

              return (
                <div key={index} className="flex-1 min-w-[24px] flex flex-col items-center gap-2 group relative">
                  {/* Tooltip on Hover */}
                  <div className="absolute -top-12 bg-gray-900 text-white text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition whitespace-nowrap pointer-events-none z-10 shadow-xl after:content-[''] after:absolute after:-bottom-1 after:left-1/2 after:-translate-x-1/2 after:border-4 after:border-transparent after:border-t-gray-900">
                    <span className="block font-bold mb-0.5">{dateLabel}</span>
                    {formatPrice(rev)} <span className="opacity-75 ml-1">({ord} orders)</span>
                  </div>
                  
                  {/* Bar */}
                  <div
                    className="w-full bg-primary-100 group-hover:bg-primary-500 rounded-t-sm transition-colors duration-300"
                    style={{ height: `${(rev / maxRevenue) * 100}%`, minHeight: '4px' }}
                  />
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* 🔴 TOP PRODUCTS & CUSTOMERS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-extrabold text-gray-800 mb-4 border-b border-gray-100 pb-3">Top Selling Products</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-gray-500 bg-gray-50">
                <tr>
                  <th className="py-3 px-4 font-bold rounded-l-lg w-10">#</th>
                  <th className="py-3 px-4 font-bold">Product Name</th>
                  <th className="py-3 px-4 font-bold text-center">Qty Sold</th>
                  <th className="py-3 px-4 font-bold text-right rounded-r-lg">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {topProducts.length > 0 ? topProducts.map((p, i) => (
                  <tr key={i} className="hover:bg-gray-50 transition group">
                    <td className="py-3 px-4 font-bold text-gray-400 group-hover:text-primary-600">{i + 1}</td>
                    <td className="py-3 px-4 font-semibold text-gray-800 line-clamp-1">{p.product_name || p.name || 'Unknown Product'}</td>
                    <td className="py-3 px-4 text-center">
                      <span className="bg-gray-100 text-gray-700 font-bold px-2 py-0.5 rounded">{safeInt(p.qty_sold || p.total_sold || p.sold)}</span>
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-green-600">
                      {formatPrice(safeFloat(p.revenue || p.total_revenue || p.total))}
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan={4} className="py-10 text-center text-gray-400 font-medium border border-dashed rounded-lg mt-2">No products sold yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-extrabold text-gray-800 mb-4 border-b border-gray-100 pb-3">Top Customers</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-gray-500 bg-gray-50">
                <tr>
                  <th className="py-3 px-4 font-bold rounded-l-lg w-10">#</th>
                  <th className="py-3 px-4 font-bold">Customer Info</th>
                  <th className="py-3 px-4 font-bold text-center">Orders</th>
                  <th className="py-3 px-4 font-bold text-right rounded-r-lg">Total Spent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {topCustomers.length > 0 ? topCustomers.map((c, i) => (
                  <tr key={i} className="hover:bg-gray-50 transition group">
                    <td className="py-3 px-4 font-bold text-gray-400 group-hover:text-primary-600">{i + 1}</td>
                    <td className="py-3 px-4 font-semibold text-gray-800">
                      {c.name || c.full_name || c.email?.split('@')[0] || 'Guest Customer'}
                      <div className="text-xs text-gray-400 font-normal">{c.email || c.customer_email || ''}</div>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded">{safeInt(c.order_count || c.total_orders || c.orders)}</span>
                    </td>
                    <td className="py-3 px-4 text-right font-extrabold text-gray-900">
                      {formatPrice(safeFloat(c.total_spent || c.revenue || c.total || 0))}
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan={4} className="py-10 text-center text-gray-400 font-medium border border-dashed rounded-lg mt-2">No customer data yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 🔴 REVENUE BY PAYMENT GATEWAY */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-lg font-extrabold text-gray-800 mb-5 border-b border-gray-100 pb-3">Revenue by Payment Gateway</h2>
        
        {gateways.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {gateways.map((g, index) => {
              const gName = g.gateway || g.name || g.method || 'Unknown'
              const gTotal = safeFloat(g.total || g.amount || g.revenue || 0)
              const gCount = safeInt(g.count || g.transactions || g.orders || 0)
              
              return (
                <div key={index} className="border border-gray-100 bg-gray-50 rounded-xl p-5 hover:border-primary-200 hover:bg-white hover:shadow-md transition-all group">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 group-hover:text-primary-600 transition-colors">
                    {gName}
                  </p>
                  <p className="text-2xl font-black text-gray-900 mb-1">
                    {formatPrice(gTotal)}
                  </p>
                  <div className="flex items-center gap-1.5 mt-2">
                    <span className="bg-white text-gray-600 text-[10px] font-bold px-2 py-0.5 rounded shadow-sm border border-gray-200">
                      {gCount} TXNS
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-10 bg-gray-50 border border-dashed border-gray-300 rounded-xl text-gray-500 font-medium">
            No payment gateway data available at the moment.
          </div>
        )}
      </div>
    </div>
  )
}