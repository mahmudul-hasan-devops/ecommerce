import { Link } from 'react-router-dom'
import { FiShoppingCart, FiHeart } from 'react-icons/fi'
import { useDispatch } from 'react-redux'
import { addToCart } from '@/store/slices/cartSlice'
import { addToWishlist } from '@/store/slices/wishlistSlice'
import { useAuth } from '@/hooks/useAuth'
import { formatPrice } from '@/utils/format'
import type { Product } from '@/types'
import type { AppDispatch } from '@/store'

export default function ProductCard({ product }: { product: Product }) {
  const dispatch = useDispatch<AppDispatch>()
  const { isAuthenticated } = useAuth()

  const handleAddCart = (e: React.MouseEvent) => {
    e.preventDefault()
    dispatch(addToCart({ product_id: product.id, quantity: 1 }))
  }

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault()
    if (!isAuthenticated) return
    dispatch(addToWishlist(product.id))
  }

  return (
    <Link to={`/products/${product.slug}`} className="card group hover:shadow-md transition overflow-hidden flex flex-col">
      <div className="relative aspect-square bg-gray-100 overflow-hidden">
        {product.primary_image ? (
          <img
            src={product.primary_image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">No image</div>
        )}
        {product.discount_percentage > 0 && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded">
            -{product.discount_percentage}%
          </span>
        )}
        <button
          onClick={handleWishlist}
          className="absolute top-2 right-2 bg-white/90 p-2 rounded-full opacity-0 group-hover:opacity-100 transition"
          title="Add to wishlist"
        >
          <FiHeart size={16} />
        </button>
      </div>
      <div className="p-3 flex-1 flex flex-col">
        {product.brand_name && <p className="text-xs text-gray-500">{product.brand_name}</p>}
        <h3 className="font-medium text-gray-900 line-clamp-2 mt-1 mb-2 text-sm">{product.name}</h3>
        <div className="flex items-center gap-1 text-xs text-yellow-500 mb-2">
          <span>★ {parseFloat(product.rating_avg).toFixed(1)}</span>
          <span className="text-gray-400">({product.rating_count})</span>
        </div>
        <div className="mt-auto flex items-center justify-between">
          <div>
            <span className="font-bold text-primary-600">{formatPrice(product.effective_price)}</span>
            {product.discount_price && (
              <span className="text-gray-400 text-xs line-through ml-2">{formatPrice(product.price)}</span>
            )}
          </div>
          <button
            onClick={handleAddCart}
            disabled={!product.in_stock}
            className="p-2 bg-primary-600 text-white rounded-full hover:bg-primary-700 transition disabled:bg-gray-300"
            title="Add to cart"
          >
            <FiShoppingCart size={14} />
          </button>
        </div>
        {!product.in_stock && <p className="text-xs text-red-500 mt-1">Out of stock</p>}
      </div>
    </Link>
  )
}
