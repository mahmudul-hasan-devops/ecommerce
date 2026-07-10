import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchFeatured, fetchNewArrivals, fetchBestSellers } from '@/store/slices/productSlice'
import { fetchFeaturedCategories } from '@/store/slices/categorySlice'
import ProductGrid from '@/components/products/ProductGrid'
import { publicApi } from '@/services/api'
import type { RootState, AppDispatch } from '@/store'
import { FiArrowRight } from 'react-icons/fi'

export default function HomePage() {
  const dispatch = useDispatch<AppDispatch>()
  
  // 1. Redux States (আপনার আগের ফাস্ট লোডিং সিস্টেম)
  const { featured, newArrivals, bestSellers } = useSelector((s: RootState) => s.products)
  const { featured: categories } = useSelector((s: RootState) => s.categories)

  // 2. Local States for Dynamic CMS
  const [sections, setSections] = useState<any[]>([])
  const [banners, setBanners] = useState<any[]>([])
  const [allProducts, setAllProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Redux data fetch
    dispatch(fetchFeatured())
    dispatch(fetchNewArrivals())
    dispatch(fetchBestSellers())
    dispatch(fetchFeaturedCategories())

    // Fetch Dynamic Sections from API
    const fetchDynamicData = async () => {
      try {
        const [secRes, banRes, prodRes] = await Promise.all([
          publicApi.get('/cms/homepage-sections/'),
          publicApi.get('/cms/banners/'),
          publicApi.get('/products/') // Custom category section এর জন্য সব প্রোডাক্ট
        ])

        const activeSections = (secRes.data?.results || secRes.data || [])
          .filter((s: any) => s.is_enabled)
          .sort((a: any, b: any) => a.display_order - b.display_order)
        
        setSections(activeSections)
        setBanners(banRes.data?.results || banRes.data || [])
        setAllProducts(prodRes.data?.results || prodRes.data || [])
      } catch (err) {
        console.error("Dynamic fetch error:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchDynamicData()
  }, [dispatch])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-10 pb-6 md:pb-12 bg-white">
      
      {/* 
        Dynamic Section Loop: 
        এডমিন প্যানেল থেকে যেভাবে অর্ডার সেট করা হবে, ঠিক সেভাবেই রেন্ডার হবে!
      */}
      {sections.map((section) => {

        // ==========================================
        // 1. HERO BANNER (No Blue Fallback)
        // ==========================================
        if (section.section_type === 'hero_banner') {
          const heroBanner = banners.find(b => b.banner_type === 'homepage_slider' && b.is_active)
          
          // যদি ব্যানার বা ছবি না থাকে, তাহলে সেকশনটি দেখাবে না
          if (!heroBanner || !heroBanner.image) return null

          return (
            <section key={section.id} className="relative bg-cover bg-center text-white" style={{ backgroundImage: `url('${heroBanner.image}')` }}>
              {/* Text readable করার জন্য হালকা ডার্ক ওভারলে (অপশনাল) */}
              <div className="absolute inset-0 bg-black/15"></div> 

              <div className="relative z-10 max-w-7xl mx-auto px-4 py-12 md:py-20 drop-shadow-lg text-center md:text-left">
                <h1 className="text-3xl md:text-5xl font-extrabold mb-3 tracking-tight drop-shadow-xl">
                  {heroBanner.title || section.title}
                </h1>
                {heroBanner.subtitle && (
                  <p className="text-lg mb-6 text-white drop-shadow-md font-medium max-w-xl mx-auto md:mx-0">
                    {heroBanner.subtitle}
                  </p>
                )}
                <Link 
                  to={heroBanner.link_url || "/products"} 
                  className="inline-flex items-center gap-2 bg-primary-600 text-white px-6 py-2.5 rounded-full font-bold hover:bg-primary-700 transition shadow-lg hover:-translate-y-0.5 duration-300 text-sm md:text-base"
                >
                  {heroBanner.button_text || "Shop Now"} <FiArrowRight size={16} />
                </Link>
              </div>
            </section>
          )
        }

        // ==========================================
        // 2. FEATURED CATEGORIES (Your Small Compact Design)
        // ==========================================
        if (section.section_type === 'featured_categories') {
          if (!categories || categories.length === 0) return null

          return (
            <section key={section.id} className="max-w-7xl mx-auto px-4 pt-2">
              <div className="flex justify-between items-center mb-5">
                <h2 className="text-xl md:text-2xl font-bold text-gray-900 tracking-tight">{section.title || 'Categories'}</h2>
                <Link to="/categories" className="text-gray-500 hover:text-primary-600 text-xs md:text-sm font-medium transition">
                  See All
                </Link>
              </div>
              
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-3 md:gap-4">
                {categories.map((c: any) => (
                  <Link key={c.id} to={`/categories/${c.slug}`} className="group flex flex-col items-center justify-start gap-2 cursor-pointer">
                    <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-gray-50 flex items-center justify-center border border-gray-100 group-hover:border-primary-300 group-hover:shadow-md group-hover:-translate-y-1 transition-all duration-300 overflow-hidden relative">
                      {c.image ? (
                        <img src={c.image} alt={c.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      ) : (
                        <span className="text-lg font-bold text-primary-300 uppercase">{c.name.substring(0, 2)}</span>
                      )}
                    </div>
                    <h3 className="font-medium text-[11px] md:text-xs text-gray-600 group-hover:text-primary-600 transition-colors text-center leading-tight px-1 line-clamp-2 w-full">
                      {c.name}
                    </h3>
                  </Link>
                ))}
              </div>
            </section>
          )
        }

        // ==========================================
        // 3. FEATURED PRODUCTS
        // ==========================================
        if (section.section_type === 'featured_products') {
          if (!featured || featured.length === 0) return null
          return (
            <section key={section.id} className="max-w-7xl mx-auto px-4">
              <div className="flex justify-between items-center mb-5 border-b border-gray-100 pb-2">
                <h2 className="text-xl md:text-2xl font-bold text-gray-900 tracking-tight">{section.title || 'Featured Products'}</h2>
                <Link to="/products?is_featured=true" className="text-primary-600 hover:text-primary-800 text-sm font-semibold flex items-center gap-1 transition">
                  View All <FiArrowRight size={14} />
                </Link>
              </div>
              <ProductGrid products={featured} />
            </section>
          )
        }

        // ==========================================
        // 4. NEW ARRIVALS
        // ==========================================
        if (section.section_type === 'new_arrivals') {
          if (!newArrivals || newArrivals.length === 0) return null
          return (
            <section key={section.id} className="max-w-7xl mx-auto px-4">
              <div className="flex justify-between items-center mb-5 border-b border-gray-100 pb-2">
                <h2 className="text-xl md:text-2xl font-bold text-gray-900 tracking-tight">{section.title || 'New Arrivals'}</h2>
                <Link to="/products?is_new_arrival=true" className="text-primary-600 hover:text-primary-800 text-sm font-semibold flex items-center gap-1 transition">
                  View All <FiArrowRight size={14} />
                </Link>
              </div>
              <ProductGrid products={newArrivals} />
            </section>
          )
        }

        // ==========================================
        // 5. BEST SELLERS
        // ==========================================
        if (section.section_type === 'best_sellers') {
          if (!bestSellers || bestSellers.length === 0) return null
          return (
            <section key={section.id} className="max-w-7xl mx-auto px-4 pb-4">
              <div className="flex justify-between items-center mb-5 border-b border-gray-100 pb-2">
                <h2 className="text-xl md:text-2xl font-bold text-gray-900 tracking-tight">{section.title || 'Best Sellers'}</h2>
                <Link to="/products?is_best_seller=true" className="text-primary-600 hover:text-primary-800 text-sm font-semibold flex items-center gap-1 transition">
                  View All <FiArrowRight size={14} />
                </Link>
              </div>
              <ProductGrid products={bestSellers} />
            </section>
          )
        }

        // ==========================================
        // 6. CUSTOM PRODUCTS BY CATEGORY
        // ==========================================
        if (section.section_type === 'custom_products') {
          const targetCategoryIds = section.selected_categories || []
          if (targetCategoryIds.length === 0) return null

          const customProducts = allProducts.filter((p: any) => 
            targetCategoryIds.includes(p.category?.id || p.category)
          )

          if (customProducts.length === 0) return null

          return (
            <section key={section.id} className="max-w-7xl mx-auto px-4 mt-4">
              <div className="flex justify-between items-center mb-5 border-b border-gray-100 pb-2">
                <div>
                  <h2 className="text-xl md:text-2xl font-bold text-gray-900 tracking-tight">{section.title || 'Special Collection'}</h2>
                  {section.subtitle && <p className="text-xs text-gray-500 mt-1">{section.subtitle}</p>}
                </div>
                <Link to="/products" className="text-primary-600 hover:text-primary-800 text-sm font-semibold flex items-center gap-1 transition">
                  View All <FiArrowRight size={14} />
                </Link>
              </div>
              <ProductGrid products={customProducts.slice(0, 12)} />
            </section>
          )
        }

        // ==========================================
        // 7. PROMOTIONAL BANNER
        // ==========================================
        if (section.section_type === 'promotional_banner') {
          const promoBanner = banners.find(b => b.banner_type === 'promotional' && b.is_active)
          if (!promoBanner) return null

          return (
            <section key={section.id} className="max-w-7xl mx-auto px-4 mt-6">
              <Link to={promoBanner.link_url || '/products'} className="block rounded-xl overflow-hidden relative group shadow-sm hover:shadow-md transition">
                {promoBanner.image ? (
                  <img src={promoBanner.image} alt={promoBanner.title} className="w-full h-32 md:h-48 object-cover group-hover:scale-105 transition duration-700" />
                ) : (
                  <div className="w-full h-32 md:h-48 bg-gray-100 flex flex-col items-center justify-center text-gray-500 border border-gray-200">
                    <h3 className="text-xl font-bold">{promoBanner.title || 'Special Offer'}</h3>
                  </div>
                )}
              </Link>
            </section>
          )
        }

        return null
      })}

      {/* Fallback if Admin has not configured any sections */}
      {sections.length === 0 && !loading && (
        <div className="text-center py-20 text-gray-500">
          <h2 className="text-2xl font-bold mb-2">Welcome to Enterprise Store</h2>
          <p>Please configure the Homepage Sections in the Admin Panel.</p>
        </div>
      )}
    </div>
  )
}