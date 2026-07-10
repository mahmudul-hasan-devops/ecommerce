import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchProducts } from '@/store/slices/productSlice'
import ProductGrid from '@/components/products/ProductGrid'
import type { RootState, AppDispatch } from '@/store'

export default function SearchPage() {
  const [searchParams] = useSearchParams()
  const q = searchParams.get('q') || ''
  const dispatch = useDispatch<AppDispatch>()
  const { list, loading } = useSelector((s: RootState) => s.products)

  useEffect(() => {
    if (q) dispatch(fetchProducts({ search: q }))
  }, [q, dispatch])

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Search: “{q}”</h1>
      <ProductGrid products={list} loading={loading} />
    </div>
  )
}
