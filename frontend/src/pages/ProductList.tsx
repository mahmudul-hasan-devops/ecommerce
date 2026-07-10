import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchProducts } from '@/store/slices/productSlice'
import { fetchCategories } from '@/store/slices/categorySlice'
import ProductGrid from '@/components/products/ProductGrid'
import type { RootState, AppDispatch } from '@/store'

export default function ProductListPage() {
  const dispatch = useDispatch<AppDispatch>()
  const [searchParams, setSearchParams] = useSearchParams()
  const { list, loading, totalPages, currentPage } = useSelector((s: RootState) => s.products)
  const { list: categories } = useSelector((s: RootState) => s.categories)

  const [ordering, setOrdering] = useState(searchParams.get('ordering') || '-created_at')
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '')
  const [minPrice, setMinPrice] = useState(searchParams.get('min_price') || '')
  const [maxPrice, setMaxPrice] = useState(searchParams.get('max_price') || '')

  useEffect(() => { dispatch(fetchCategories()) }, [dispatch])

  useEffect(() => {
    const params: Record<string, any> = {}
    searchParams.forEach((v, k) => { params[k] = v })
    dispatch(fetchProducts(params))
  }, [searchParams, dispatch])

  const applyFilters = () => {
    const params: Record<string, string> = { ordering }
    if (selectedCategory) params.category = selectedCategory
    if (minPrice) params.min_price = minPrice
    if (maxPrice) params.max_price = maxPrice
    setSearchParams(params)
  }

  const clearFilters = () => {
    setSelectedCategory(''); setMinPrice(''); setMaxPrice(''); setOrdering('-created_at')
    setSearchParams({})
  }

  const goToPage = (p: number) => {
    const params: Record<string, string> = {}
    searchParams.forEach((v, k) => { params[k] = v })
    params.page = String(p)
    setSearchParams(params)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-4 gap-6">
      <aside className="md:col-span-1">
        <div className="card p-4 space-y-4">
          <div>
            <label className="label">Category</label>
            <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="input-field">
              <option value="">All</option>
              {categories.map((c: any) => <option key={c.id} value={c.slug}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Min Price</label>
            <input type="number" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="label">Max Price</label>
            <input type="number" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="label">Sort By</label>
            <select value={ordering} onChange={(e) => setOrdering(e.target.value)} className="input-field">
              <option value="-created_at">Newest</option>
              <option value="price">Price: Low → High</option>
              <option value="-price">Price: High → Low</option>
              <option value="-rating_avg">Highest Rated</option>
              <option value="-sold_count">Best Selling</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button onClick={applyFilters} className="btn-primary flex-1">Apply</button>
            <button onClick={clearFilters} className="btn-outline">Clear</button>
          </div>
        </div>
      </aside>

      <div className="md:col-span-3">
        <div className="mb-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">Products</h1>
        </div>
        <ProductGrid products={list} loading={loading} />

        {totalPages > 1 && (
          <div className="mt-6 flex justify-center gap-2 flex-wrap">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => goToPage(p)}
                className={`px-3 py-1 rounded ${p === currentPage ? 'bg-primary-600 text-white' : 'bg-white border'}`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
