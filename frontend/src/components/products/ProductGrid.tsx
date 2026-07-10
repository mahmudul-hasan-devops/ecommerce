import { Link } from 'react-router-dom'
import { formatPrice } from '@/utils/format'

export default function ProductGrid({ products }: { products: any[] }) {
  if (!products || products.length === 0) {
    return <p className="text-gray-500 text-sm">No products found.</p>
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
      {products.map((p) => {
        // 🔴 Smart Price Calculation
        const currentPrice = p.effective_price || p.discount_price || p.price;
        const oldPrice = p.compare_at_price || (p.discount_price ? p.price : null);
        const hasDiscount = oldPrice && parseFloat(oldPrice) > parseFloat(currentPrice);

        return (
          <Link 
            key={p.id} 
            to={`/products/${p.slug}`} 
            className="bg-white border border-gray-100 rounded-lg hover:shadow-md transition overflow-hidden flex flex-col group"
          >
            <div className="aspect-square bg-gray-50 relative overflow-hidden">
              {p.primary_image ? (
                <img src={p.primary_image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">No Image</div>
              )}
              
              {/* Discount Badge */}
              {hasDiscount && (
                <span className="absolute top-2 right-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                  Sale
                </span>
              )}

              {p.stock <= 0 && (
                <span className="absolute top-2 left-2 bg-gray-900 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                  Out of Stock
                </span>
              )}
            </div>

            <div className="p-3 flex flex-col flex-grow">
              <h3 className="text-xs md:text-sm font-medium text-gray-800 line-clamp-2 group-hover:text-primary-600 mb-1 leading-snug">
                {p.name}
              </h3>
              
              <div className="mt-auto pt-2 flex items-center gap-1.5 flex-wrap">
                {/* 🔴 Shows Discounted Price */}
                <span className="font-bold text-primary-600 text-sm md:text-base">
                  {formatPrice(currentPrice)}
                </span>
                
                {/* 🔴 Shows Strikethrough Old Price */}
                {hasDiscount && (
                  <span className="text-[10px] md:text-xs text-gray-400 line-through">
                    {formatPrice(oldPrice)}
                  </span>
                )}
              </div>
            </div>
          </Link>
        )
      })}
    </div>
  )
}