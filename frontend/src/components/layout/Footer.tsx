import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import type { RootState } from '@/store'

export default function Footer() {
  // Grab settings from Redux
  const company = useSelector((s: RootState) => s.settings.company)

  return (
    <footer className="bg-gray-900 text-gray-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="text-white text-lg font-bold mb-3">{company?.company_name || 'Enterprise Store'}</h3>
          <p className="text-sm">Your trusted online shopping destination.</p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Shop</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/products" className="hover:text-white">All Products</Link></li>
            <li><Link to="/products?is_new_arrival=true" className="hover:text-white">New Arrivals</Link></li>
            <li><Link to="/products?is_best_seller=true" className="hover:text-white">Best Sellers</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Account</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/dashboard" className="hover:text-white">Dashboard</Link></li>
            <li><Link to="/dashboard/orders" className="hover:text-white">My Orders</Link></li>
            <li><Link to="/wishlist" className="hover:text-white">Wishlist</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Support</h4>
          <ul className="space-y-2 text-sm">
            <li>Email: {company?.company_email || 'support@example.com'}</li>
            <li>Phone: {company?.support_phone || '+880-1XXX-XXXXXX'}</li>
            {company?.address && <li className="whitespace-pre-wrap mt-2">{company.address}</li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-800 py-4 text-center text-sm">
        © {new Date().getFullYear()} {company?.company_name || 'Enterprise Store'}. All rights reserved.
      </div>
    </footer>
  )
}