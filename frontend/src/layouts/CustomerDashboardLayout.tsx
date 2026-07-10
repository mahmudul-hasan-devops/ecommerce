import { Outlet, NavLink } from 'react-router-dom'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import MobileBottomNav from '@/components/layout/MobileBottomNav'

const menu = [
  { to: '/dashboard', label: 'Overview', end: true },
  { to: '/dashboard/orders', label: 'Orders' },
  { to: '/dashboard/addresses', label: 'Addresses' },
  { to: '/dashboard/profile', label: 'Profile' },
  { to: '/dashboard/notifications', label: 'Notifications' },
  { to: '/dashboard/change-password', label: 'Security' },
]

export default function CustomerDashboardLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 py-6 grid grid-cols-1 md:grid-cols-4 gap-6 pb-24 md:pb-8">
        
        {/* =========================================
            MOBILE MENU (Swipeable Horizontal Pills)
            ========================================= */}
        <nav 
          className="md:hidden col-span-1 flex overflow-x-auto gap-2 pb-2 -mx-4 px-4 snap-x"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }} // Hides scrollbar for clean look
        >
          {/* Webkit scrollbar hiding is done via inline style or tailwind, adding a fallback wrapper */}
          <style>{`nav::-webkit-scrollbar { display: none; }`}</style>
          
          {menu.map((m) => (
            <NavLink
              key={m.to}
              to={m.to}
              end={m.end}
              className={({ isActive }) =>
                `whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all snap-start ${
                  isActive 
                    ? 'bg-primary-600 text-white shadow-md' 
                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
                }`
              }
            >
              {m.label}
            </NavLink>
          ))}
        </nav>

        {/* =========================================
            DESKTOP MENU (Classic Sidebar)
            ========================================= */}
        <aside className="md:col-span-1 hidden md:block">
          <nav className="bg-white rounded-xl shadow-sm border border-gray-200 p-3 space-y-1 sticky top-24">
            <h2 className="px-3 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
              My Account
            </h2>
            {menu.map((m) => (
              <NavLink
                key={m.to}
                to={m.to}
                end={m.end}
                className={({ isActive }) =>
                  `block px-4 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                    isActive 
                      ? 'bg-primary-50 text-primary-700 font-semibold shadow-sm' 
                      : 'text-gray-700 hover:bg-gray-50 hover:text-primary-600'
                  }`
                }
              >
                {m.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* =========================================
            MAIN CONTENT AREA
            ========================================= */}
        <main className="md:col-span-3">
          <Outlet />
        </main>

      </div>
      
      <Footer />
      <MobileBottomNav />
    </div>
  )
}