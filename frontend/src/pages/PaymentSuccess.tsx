import { Link, useSearchParams } from 'react-router-dom'
import { FiCheckCircle } from 'react-icons/fi'

export default function PaymentSuccessPage() {
  const [searchParams] = useSearchParams()
  const orderNumber = searchParams.get('order') || ''
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <FiCheckCircle className="mx-auto text-green-500 mb-4" size={64} />
      <h1 className="text-2xl font-bold mb-2">Payment Successful!</h1>
      <p className="text-gray-600 mb-2">Your order has been placed successfully.</p>
      {orderNumber && <p className="text-sm text-gray-500 mb-4">Order #: {orderNumber}</p>}
      <div className="flex gap-3 justify-center mt-6">
        <Link to="/dashboard/orders" className="btn-primary">View My Orders</Link>
        <Link to="/products" className="btn-outline">Continue Shopping</Link>
      </div>
    </div>
  )
}
