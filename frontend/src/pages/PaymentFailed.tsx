import { Link } from 'react-router-dom'
import { FiXCircle } from 'react-icons/fi'

export default function PaymentFailedPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <FiXCircle className="mx-auto text-red-500 mb-4" size={64} />
      <h1 className="text-2xl font-bold mb-2">Payment Failed</h1>
      <p className="text-gray-600 mb-6">Something went wrong with your payment. Please try again.</p>
      <div className="flex gap-3 justify-center">
        <Link to="/cart" className="btn-primary">Back to Cart</Link>
        <Link to="/products" className="btn-outline">Continue Shopping</Link>
      </div>
    </div>
  )
}
