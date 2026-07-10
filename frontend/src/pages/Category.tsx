import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchProducts } from '@/store/slices/productSlice'
import { publicApi } from '@/services/api'
import ProductGrid from '@/components/products/ProductGrid'
import type { RootState, AppDispatch } from '@/store'

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>()
  const [searchParams] = useSearchParams()
  const dispatch = useDispatch<AppDispatch>()
  
  const { list, loading } = useSelector((s: RootState) => s.products)
  
  // State for holding current Category Details (Image, Name, Description)
  const [categoryDetails, setCategoryDetails] = useState<any>(null)
  const [catLoading, setCatLoading] = useState(true)

  useEffect(() => {
    if (slug) {
      // 1. Fetch Products for this category via Redux
      const params: Record<string, any> = { category: slug }
      searchParams.forEach((v, k) => { params[k] = v })
      dispatch(fetchProducts(params))

      // 2. Fetch Category Details directly to show Category Image & Name
      setCatLoading(true)
      publicApi.get(`/categories/${slug}/`)
        .then((res) => {
          setCategoryDetails(res.data?.data || res.data)
        })
        .catch((err) => {
          console.error("Failed to fetch category details:", err)
        })
        .finally(() => setCatLoading(false))
    }
  }, [slug, searchParams, dispatch])

  // Get Display Name (from API if exists, otherwise generate from slug)
  const displayName = categoryDetails?.name || slug?.replace(/-/g, ' ') || 'Category'

  return (
    <div className="bg-gray-50 min-h-screen pb-12">
      
      {/* 🔴 Category Banner Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm mb-8">
        <div className="max-w-7xl mx-auto px-4 py-8 md:py-12 flex flex-col md:flex-row items-center gap-6 md:gap-10">
          
          {/* Category Image */}
          <div className="w-24 h-24 md:w-32 md:h-32 shrink-0 bg-gray-50 rounded-full border border-gray-100 flex items-center justify-center overflow-hidden shadow-sm">
            {catLoading ? (
              <div className="animate-pulse bg-gray-200 w-full h-full"></div>
            ) : categoryDetails?.image ? (
              <img src={categoryDetails.image} alt={displayName} className="w-full h-full object-cover" />
            ) : (
              <span className="text-4xl font-extrabold text-primary-200 uppercase">{displayName.substring(0, 2)}</span>
            )}
          </div>

          {/* Category Text Info */}
          <div className="text-center md:text-left flex-1">
            <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 capitalize tracking-tight">
              {displayName}
            </h1>
            {categoryDetails?.description ? (
              <p className="mt-3 text-gray-600 max-w-2xl text-sm md:text-base leading-relaxed">
                {categoryDetails.description}
              </p>
            ) : (
              <p className="mt-3 text-gray-500 text-sm md:text-base">
                Explore our collection of high-quality {displayName.toLowerCase()} products.
              </p>
            )}
            
            {/* Product Count Badge */}
            {!loading && (
              <div className="mt-4">
                <span className="inline-block bg-primary-50 text-primary-700 text-xs font-bold px-3 py-1 rounded-full border border-primary-100">
                  {list?.length || 0} Products Available
                </span>
              </div>
            )}
          </div>
          
        </div>
      </div>

      {/* 🔴 Products Grid Section */}
      <div className="max-w-7xl mx-auto px-4">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
          </div>
        ) : list && list.length > 0 ? (
          <ProductGrid products={list} />
        ) : (
          <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-300">
            <h2 className="text-xl font-bold text-gray-800 mb-2">No products found</h2>
            <p className="text-gray-500">We couldn't find any products in the "{displayName}" category right now.</p>
          </div>
        )}
      </div>
    </div>
  )
}