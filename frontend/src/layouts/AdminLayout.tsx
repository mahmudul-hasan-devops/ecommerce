import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { logout } from '@/store/slices/authSlice'
import type { AppDispatch } from '@/store'
import {
  FiHome, FiBox, FiPackage, FiShoppingBag, FiUsers, FiTag,
  FiStar, FiFileText, FiTruck, FiCreditCard, FiSettings,
  FiBarChart2, FiDownload, FiFolder, FiAward, FiLayers,
  FiActivity, FiMail, FiGlobe, FiRefreshCw, FiLogOut, FiMenu, FiX
} from 'react-icons/fi'

const menuGroups = [
  {
    title: 'Overview',
    items: [
      { to: '/admin', label: 'Dashboard', icon: <FiHome />, end: true },
      { to: '/admin/analytics', label: 'Analytics', icon: <FiBarChart2 /> },
    ],
  },
  {
    title: 'Catalog',
    items: [
      { to: '/admin/products', label: 'Products', icon: <FiBox /> },
      { to: '/admin/categories', label: 'Categories', icon: <FiFolder /> },
      { to: '/admin/brands', label: 'Brands', icon: <FiAward /> },
      { to: '/admin/inventory', label: 'Inventory', icon: <FiLayers /> },
    ],
  },
  {
    title: 'Sales',
    items: [
      { to: '/admin/orders', label: 'Orders', icon: <FiShoppingBag /> },
      { to: '/admin/payments', label: 'Payments', icon: <FiCreditCard /> },
      { to: '/admin/refunds', label: 'Refunds', icon: <FiRefreshCw /> },
      { to: '/admin/returns', label: 'Returns', icon: <FiPackage /> },
    ],
  },
  {
    title: 'Marketing & Users',
    items: [
      { to: '/admin/coupons', label: 'Coupons', icon: <FiTag /> },
      { to: '/admin/customers', label: 'Customers', icon: <FiUsers /> },
      { to: '/admin/users', label: 'Users & Roles', icon: <FiUsers /> },
    ],
  },
  {
    title: 'Content & Config',
    items: [
      { to: '/admin/banners', label: 'Banners', icon: <FiFileText /> },
      { to: '/admin/homepage', label: 'Homepage', icon: <FiHome /> },
      { to: '/admin/shipping', label: 'Shipping', icon: <FiTruck /> },
      { to: '/admin/settings', label: 'Settings', icon: <FiSettings /> },
    ],
  },
]

export default function AdminLayout() {
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = async () => {
    await dispatch(logout())
    navigate('/login')
  }

  return (
    <div className="min-h-screen flex bg-gray-50 overflow-hidden">
      
      {/* Mobile Top Bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-gray-900 text-white flex items-center justify-between px-4 z-50">
        <span className="font-bold">Admin Panel</span>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2">
          {sidebarOpen ? <FiX size={24} /> : <FiMenu size={24} />}
        </button>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-50 w-64 bg-gray-900 text-white flex flex-col h-full
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-5 border-b border-gray-800 hidden md:block">
          <h1 className="text-xl font-bold">Admin Panel</h1>
        </div>
        <nav className="flex-1 p-3 space-y-4 overflow-y-auto mt-16 md:mt-0 pb-20 md:pb-0">
          {menuGroups.map((group) => (
            <div key={group.title}>
              <p className="text-[10px] uppercase text-gray-500 font-bold px-3 mb-2 tracking-wider">{group.title}</p>
              <div className="space-y-1">
                {group.items.map((m) => (
                  <NavLink
                    key={m.to}
                    to={m.to}
                    end={m.end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${isActive ? 'bg-primary-600 text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'}`
                    }
                  >
                    <span className="text-lg">{m.icon}</span>
                    {m.label}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-800">
          <button
            onClick={handleLogout}
            className="w-full bg-red-600 hover:bg-red-700 px-3 py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition"
          >
            <FiLogOut /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 mt-16 md:mt-0 w-full">
        <Outlet />
      </main>
    </div>
  )
}