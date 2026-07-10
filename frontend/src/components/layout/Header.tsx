import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { logout } from '@/store/slices/authSlice'
import { publicApi } from '@/services/api'
import { FiSearch, FiShoppingCart, FiUser, FiChevronDown, FiChevronRight, FiLogOut, FiPackage, FiHeart } from 'react-icons/fi'
import type { RootState, AppDispatch } from '@/store'

export default function Header() {
  const [searchQuery, setSearchQuery] = useState('')
  const [allCategories, setAllCategories] = useState<any[]>([])
  const [featuredCategories, setFeaturedCategories] = useState<any[]>([])
  
  const navigate = useNavigate()
  const dispatch = useDispatch<AppDispatch>()
  
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth || {})
  const cart = useSelector((state: RootState) => state.cart.cart)
  const company = useSelector((state: RootState) => state.settings?.company) 

  const isAdmin = !!(
    (user as any)?.isAdmin ||
    (user as any)?.is_admin ||
    (user as any)?.role === 'admin' ||
    (user as any)?.roles?.includes?.('admin')
  )

  const cartItemCount = cart?.total_items || 0
  const brandName = company?.company_name || 'Enterprise'

  // Fetch Categories for Desktop Header
  useEffect(() => {
    publicApi.get('/categories/')
      .then((res) => {
        const cats = res.data?.results || res.data?.data || res.data || []
        
        // 1. All Root Categories (For the main 'Categories' dropdown)
        const rootCats = cats.filter((c: any) => c.parent === null || c.parent === undefined)
        setAllCategories(rootCats.length > 0 ? rootCats : cats)

        // 2. 🔴 Featured Categories (For direct Header links)
        // Taking top 4 or 5 featured categories so the header doesn't break
        const featuredCats = rootCats.filter((c: any) => c.is_featured).slice(0, 5)
        setFeaturedCategories(featuredCats)
      })
      .catch(err => console.error("Categories fetch failed:", err))
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery('')
    }
  }

  const handleLogout = async () => {
    await dispatch(logout())
    navigate('/')
  }

  return (
    <header className="bg-white shadow-sm sticky top-0 z-[50] border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4 md:gap-8">
        
        {/* LOGO */}
        <Link to="/" className="text-xl md:text-2xl font-extrabold text-primary-600 tracking-tight whitespace-nowrap">
          {brandName}
        </Link>

        {/* ========================================== */}
        {/* DESKTOP NAVIGATION & FEATURED CATEGORIES */}
        {/* ========================================== */}
        <nav className="hidden lg:flex items-center gap-6 font-semibold text-sm text-gray-700">
          
          <Link to="/" className="hover:text-primary-600 transition">Home</Link>
          
          {/* Main "All Categories" Dropdown */}
          <div className="relative group">
            <button className="flex items-center gap-1 hover:text-primary-600 py-5 transition outline-none">
              All Categories <FiChevronDown className="mt-0.5 group-hover:rotate-180 transition duration-300" />
            </button>
            <div className="absolute top-full left-0 hidden group-hover:block w-64 bg-white shadow-xl rounded-b-xl border border-t-0 border-gray-100 py-2 z-50">
              {allCategories.map(cat => {
                const children = cat.children || cat.subcategories || []
                return (
                  <div key={cat.id} className="relative group/sub">
                    <Link to={`/categories/${cat.slug || cat.id}`} className="flex justify-between items-center px-4 py-2.5 hover:bg-primary-50 hover:text-primary-600 transition">
                      {cat.name}
                      {children.length > 0 && <FiChevronRight className="text-gray-400" />}
                    </Link>
                    {children.length > 0 && (
                      <div className="absolute top-0 left-full hidden group-hover/sub:block w-56 bg-white shadow-xl rounded-xl border border-gray-100 py-2 ml-1 z-50">
                        <div className="px-4 py-2 border-b border-gray-100 font-bold text-gray-800">{cat.name}</div>
                        {children.map((child: any) => (
                          <Link key={child.id} to={`/categories/${child.slug || child.id}`} className="block px-4 py-2 text-sm hover:bg-primary-50 hover:text-primary-600 transition">
                            {child.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* 🔴 Featured Categories Pinned to Header */}
          {featuredCategories.map(cat => {
            const children = cat.children || cat.subcategories || []
            const hasChildren = children.length > 0

            if (hasChildren) {
              return (
                <div key={cat.id} className="relative group">
                  <button className="flex items-center gap-1 hover:text-primary-600 py-5 transition outline-none">
                    {cat.name} <FiChevronDown className="mt-0.5 group-hover:rotate-180 transition duration-300" />
                  </button>
                  <div className="absolute top-full left-0 hidden group-hover:block w-56 bg-white shadow-xl rounded-b-xl border border-t-0 border-gray-100 py-2 z-50">
                    <Link to={`/categories/${cat.slug || cat.id}`} className="block px-4 py-2 text-sm font-bold text-primary-600 border-b border-gray-100 mb-1 hover:bg-primary-50">
                      View All {cat.name}
                    </Link>
                    {children.map((child: any) => (
                      <Link key={child.id} to={`/categories/${child.slug || child.id}`} className="block px-4 py-2 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition">
                        {child.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )
            }

            // If no children, just a simple link
            return (
              <Link key={cat.id} to={`/categories/${cat.slug || cat.id}`} className="hover:text-primary-600 py-5 transition whitespace-nowrap">
                {cat.name}
              </Link>
            )
          })}
        </nav>

        {/* DESKTOP SEARCH BAR */}
        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md ml-auto lg:ml-4">
          <div className="relative w-full">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full bg-gray-100 border border-transparent focus:border-primary-300 rounded-full py-2 pl-5 pr-10 text-sm focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary-50 transition-all"
            />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-primary-600 outline-none">
              <FiSearch size={18} />
            </button>
          </div>
        </form>

        {/* ICONS (Wishlist, Cart, Account) */}
        <div className="flex items-center gap-5 md:gap-6">
          <Link to="/wishlist" className="hidden md:block text-gray-700 hover:text-primary-600 transition" title="Wishlist">
            <FiHeart size={22} />
          </Link>
          
          <Link to="/cart" className="text-gray-700 hover:text-primary-600 relative transition" title="Cart">
            <FiShoppingCart size={22} />
            {cartItemCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 bg-primary-600 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center shadow-sm">
                {cartItemCount}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="relative group hidden md:block">
              <button className="flex items-center gap-1.5 text-gray-700 hover:text-primary-600 outline-none py-5">
                <div className="w-8 h-8 bg-primary-50 text-primary-700 rounded-full flex items-center justify-center border border-primary-100 font-bold text-sm">
                  {user?.email.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-semibold max-w-[100px] truncate">{user?.email.split('@')[0]}</span>
                <FiChevronDown className="mt-0.5" />
              </button>
              
              <div className="absolute right-0 top-full hidden group-hover:block bg-white shadow-xl rounded-xl py-2 w-52 border border-gray-100 z-50">
                <div className="px-4 py-2 border-b border-gray-50 mb-1">
                  <p className="text-xs text-gray-500">Signed in as</p>
                  <p className="text-sm font-bold text-gray-900 truncate">{user?.email}</p>
                </div>
                {isAdmin && (
                  <Link to="/admin" className="block px-4 py-2 hover:bg-gray-50 text-sm font-medium text-gray-700 hover:text-primary-600">
                    Admin Panel
                  </Link>
                )}
                <Link to="/dashboard" className="block px-4 py-2 hover:bg-gray-50 text-sm font-medium text-gray-700 hover:text-primary-600">
                  My Dashboard
                </Link>
                <Link to="/dashboard/orders" className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 text-sm font-medium text-gray-700 hover:text-primary-600">
                  <FiPackage size={14} /> My Orders
                </Link>
                <div className="border-t border-gray-50 mt-1 pt-1">
                  <button onClick={handleLogout} className="w-full text-left flex items-center gap-2 px-4 py-2 hover:bg-red-50 text-sm font-bold text-red-600 transition">
                    <FiLogOut size={14} /> Logout
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <Link to="/login" className="hidden md:block bg-gray-900 hover:bg-primary-600 text-white text-sm font-bold px-5 py-2 rounded-full transition shadow-sm">
              Login
            </Link>
          )}
        </div>
      </div>

      {/* MOBILE SEARCH BAR */}
      <div className="md:hidden px-4 pb-3">
        <form onSubmit={handleSearch} className="relative w-full">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products..."
            className="w-full bg-gray-100 border border-transparent focus:border-primary-300 rounded-full py-2 pl-4 pr-10 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-100 transition-all"
          />
          <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-primary-600">
            <FiSearch size={16} />
          </button>
        </form>
      </div>
    </header>
  )
}