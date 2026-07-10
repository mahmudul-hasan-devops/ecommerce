import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { FiTrash2, FiMinus, FiPlus } from 'react-icons/fi'
import { updateCartItem, removeCartItem, clearCart } from '@/store/slices/cartSlice'
import { formatPrice } from '@/utils/format'
import EmptyState from '@/components/common/EmptyState'
import type { RootState, AppDispatch } from '@/store'

export default function CartPage() {
  const cart = useSelector((s: RootState) => s.cart.cart)
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()

  if (!cart || cart.items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <EmptyState
          title="Your cart is empty"
          description="Add products to get started"
          action={<Link to="/products" className="btn-primary">Shop Now</Link>}
        />
      </div>
    )
  }

  const handleCheckout = () => {
    // We removed the authentication check entirely!
    // Everyone, including guests, will go straight to checkout.
    navigate('/checkout')
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Shopping Cart</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {cart.items.map((item) => (
            <div key={item.id} className="card p-4 flex gap-4">
              <div className="w-20 h-20 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                {item.product_image ? (
                  <img src={item.product_image} alt={item.product_name} className="w-full h-full object-cover" />
                ) : null}
              </div>
              <div className="flex-1">
                <Link to={`/products/${item.product_slug}`} className="font-medium hover:text-primary-600 line-clamp-2">
                  {item.product_name}
                </Link>
                {item.variant_name && <p className="text-sm text-gray-500">{item.variant_name}</p>}
                <p className="text-primary-600 font-semibold mt-1">{formatPrice(item.unit_price)}</p>
              </div>
              <div className="flex flex-col items-end justify-between">
                <button onClick={() => dispatch(removeCartItem(item.id))} className="text-red-500 hover:text-red-700">
                  <FiTrash2 />
                </button>
                <div className="flex items-center border rounded">
                  <button
                    onClick={() => dispatch(updateCartItem({ itemId: item.id, quantity: Math.max(1, item.quantity - 1) }))}
                    className="p-1 hover:bg-gray-100"
                  >
                    <FiMinus size={14} />
                  </button>
                  <span className="px-3 text-sm">{item.quantity}</span>
                  <button
                    onClick={() => dispatch(updateCartItem({ itemId: item.id, quantity: Math.min(item.available_stock, item.quantity + 1) }))}
                    className="p-1 hover:bg-gray-100"
                  >
                    <FiPlus size={14} />
                  </button>
                </div>
                <p className="text-sm font-semibold">{formatPrice(item.line_total)}</p>
              </div>
            </div>
          ))}
          <button onClick={() => dispatch(clearCart())} className="text-red-600 text-sm hover:underline">Clear cart</button>
        </div>

        <div className="card p-6 h-fit sticky top-20">
          <h2 className="text-lg font-bold mb-4">Order Summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span>Items ({cart.total_items})</span><span>{formatPrice(cart.subtotal)}</span></div>
            <div className="flex justify-between text-gray-500"><span>Discount</span><span>-{formatPrice(cart.total_discount)}</span></div>
            <div className="border-t pt-2 flex justify-between font-bold text-base">
              <span>Total</span><span>{formatPrice(cart.grand_total)}</span>
            </div>
            <p className="text-xs text-gray-500">Shipping and taxes calculated at checkout.</p>
          </div>
          <button onClick={handleCheckout} className="btn-primary w-full mt-4">Proceed to Checkout</button>
          <Link to="/products" className="block text-center mt-3 text-sm text-primary-600 hover:underline">Continue shopping</Link>
        </div>
      </div>
    </div>
  )
}