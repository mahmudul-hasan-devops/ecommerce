import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { FiHome, FiGrid, FiHeart, FiShoppingCart, FiUser, FiX, FiChevronDown, FiChevronUp } from 'react-icons/fi'
import { useSelector } from 'react-redux'
import { useAuth } from '@/hooks/useAuth'
import { publicApi } from '@/services/api'
import type { RootState } from '@/store'

// Mobile Accordion Component for Nested Categories
const MobileCategoryAccordion = ({ category, onClose }: { category: any, onClose: () => void }) => {
  const [isOpen, setIsOpen] = useState(false)
  
  const children = category.children || category.subcategories || []
  const hasChildren = children.length > 0

  return (
    <div className="border-b border-gray-100 last:border-0">
      <div 
        className="flex justify-between items-center py-3 px-2 font-medium text-gray-800"
        onClick={() => hasChildren ? setIsOpen(!isOpen) : null}
      >
        {hasChildren ? (
          <span className="cursor-pointer flex-1">{category.name}</span>
        ) : (
          <Link to={`/categories/${category.slug || category.id}`} onClick={onClose} className="flex-1 block">
            {category.name}
          </Link>
        )}
        
        {hasChildren && (
          <button className="p-2 text-gray-500 outline-none">
            {isOpen ? <FiChevronUp /> : <FiChevronDown />}
          </button>
        )}
      </div>
      
      {isOpen && hasChildren && (
        <div className="pl-4 pb-2 bg-gray-50 rounded-lg mx-2 mb-2">
          <Link 
            to={`/categories/${category.slug || category.id}`} 
            onClick={onClose} 
            className="block py-3 px-3 text-sm text-primary-600 font-bold border-b border-gray-200"
          >
            View All {category.name}
          </Link>
          {children.map((child: any) => (
            <Link 
              key={child.id} 
              to={`/categories/${child.slug || child.id}`} 
              onClick={onClose}
              className="block py-3 px-3 text-sm text-gray-600 hover:text-primary-600"
            >
              {child.name}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export default function MobileBottomNav() {
  const location = useLocation()
  const cart = useSelector((s: RootState) => s.cart.cart)
  const { isAuthenticated } = useAuth()
  
  const totalItems = cart?.total_items || 0

  // Drawer & Category State
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [categories, setCategories] = useState<any[]>([])
  const [loadingCats, setLoadingCats] = useState(false)

  // Fetch Categories only when drawer is opened for the first time
  useEffect(() => {
    if (drawerOpen && categories.length === 0) {
      setLoadingCats(true)
      publicApi.get('/categories/')
        .then((res) => {
          const cats = res.data?.results || res.data?.data || res.data || []
          const rootCats = cats.filter((c: any) => c.parent === null || c.parent === undefined)
          setCategories(rootCats.length > 0 ? rootCats : cats)
        })
        .catch(err => console.error("Categories fetch failed:", err))
        .finally(() => setLoadingCats(false))
    }
  }, [drawerOpen, categories.length])

  // Lock background scroll when drawer is open
  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => { document.body.style.overflow = 'unset' }
  }, [drawerOpen])

  // Define Nav Items (Notice the 'isButton' flag for Categories)
  const navItems = [
    { path: '/', label: 'Home', icon: <FiHome size={22} /> },
    { isButton: true, label: 'Categories', icon: <FiGrid size={22} />, onClick: () => setDrawerOpen(true) },
    { path: '/cart', label: 'Cart', icon: <FiShoppingCart size={22} />, badge: totalItems },
    { path: '/wishlist', label: 'Wishlist', icon: <FiHeart size={22} /> },
    { path: isAuthenticated ? '/dashboard' : '/login', label: 'Account', icon: <FiUser size={22} /> },
  ]

  return (
    <>
      {/* 1. BOTTOM NAVIGATION BAR */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 pb-safe shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
        <div className="flex justify-around items-center h-16">
          {navItems.map((item) => {
            const isActive = !item.isButton && (location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path!)))
            
            const content = (
              <>
                <div className="relative">
                  {item.icon}
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-medium">{item.label}</span>
              </>
            )

            const className = `flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors outline-none ${
              isActive || (item.label === 'Categories' && drawerOpen) ? 'text-primary-600' : 'text-gray-500 hover:text-primary-600'
            }`

            // Render Button for Categories, Link for others
            if (item.isButton) {
              return (
                <button key={item.label} onClick={item.onClick} className={className}>
                  {content}
                </button>
              )
            }

            return (
              <Link key={item.label} to={item.path!} onClick={() => setDrawerOpen(false)} className={className}>
                {content}
              </Link>
            )
          })}
        </div>
      </div>

      {/* 2. CATEGORY SLIDE-UP DRAWER */}
      {drawerOpen && (
        <div className="md:hidden fixed inset-0 z-[100] flex flex-col justify-end">
          {/* Dark Overlay Backdrop */}
          <div 
            className="absolute inset-0 bg-black/60 transition-opacity" 
            onClick={() => setDrawerOpen(false)}
          />
          
          {/* Drawer Content Area */}
          <div className="relative bg-white w-full rounded-t-3xl shadow-2xl h-[70vh] flex flex-col animate-slide-up">
            
            {/* Header */}
            <div className="flex justify-between items-center p-4 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">All Categories</h2>
              <button 
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200 outline-none"
              >
                <FiX size={20} />
              </button>
            </div>

            {/* Scrollable Category List */}
            <div className="overflow-y-auto p-2 flex-1 pb-10">
              {loadingCats ? (
                <div className="flex justify-center py-10">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                </div>
              ) : categories.length === 0 ? (
                <p className="text-center text-gray-500 mt-10">No categories found.</p>
              ) : (
                <div className="flex flex-col">
                  {categories.map(cat => (
                    <MobileCategoryAccordion 
                      key={cat.id} 
                      category={cat} 
                      onClose={() => setDrawerOpen(false)} 
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}