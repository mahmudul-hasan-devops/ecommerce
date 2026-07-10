import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchWishlist, removeFromWishlist } from '@/store/slices/wishlistSlice'
import { wishlistApi } from '@/services/cart.api'
import { formatPrice } from '@/utils/format'
import EmptyState from '@/components/common/EmptyState'
import { fetchCart } from '@/store/slices/cartSlice'
import toast from 'react-hot-toast'
import type { RootState, AppDispatch } from '@/store'

export default function WishlistPage() {
  const dispatch = useDispatch<AppDispatch>()
  const { items, loading } = useSelector((s: RootState) => s.wishlist)

  useEffect(() => { dispatch(fetchWishlist()) }, [dispatch])

  const handleMoveToCart = async (productId: number) => {
    try {
      await wishlistApi.moveToCart(productId)
      toast.success('Moved to cart')
      dispatch(fetchWishlist())
      dispatch(fetchCart())
    } catch {
      toast.error('Failed to move')
    }
  }

  if (loading) return <div className="max-w-7xl mx-auto px-4 py-8">Loading...</div>

  if (!items.length) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <EmptyState
          title="Your wishlist is empty"
          description="Save your favorites here"
          action={<Link to="/products" className="btn-primary">Browse Products</Link>}
        />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">My Wishlist</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((w: any) => (
          <div key={w.id} className="card p-4">
            <Link to={`/products/${w.product.slug}`} className="flex gap-3">
              <div className="w-20 h-20 bg-gray-100 rounded overflow-hidden">
                {w.product.primary_image && <img src={w.product.primary_image} alt="" className="w-full h-full object-cover" />}
              </div>
              <div className="flex-1">
                <h3 className="font-medium line-clamp-2">{w.product.name}</h3>
                <p className="text-primary-600 font-semibold mt-1">{formatPrice(w.product.effective_price)}</p>
              </div>
            </Link>
            <div className="mt-3 flex gap-2">
              <button onClick={() => handleMoveToCart(w.product.id)} className="btn-primary flex-1 text-sm">Move to Cart</button>
              <button onClick={() => dispatch(removeFromWishlist(w.id))} className="btn-outline text-sm">Remove</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
