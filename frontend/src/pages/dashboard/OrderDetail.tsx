import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { orderApi } from '@/services/order.api'
import { formatPrice, formatDateTime } from '@/utils/format'
import toast from 'react-hot-toast'
import Loading from '@/components/common/Loading'

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [order, setOrder] = useState<any>(null)

  const load = () => {
    if (id) orderApi.detail(parseInt(id)).then((r) => setOrder(r.data.data || r.data))
  }

  useEffect(() => { load() }, [id])

  const handleCancel = async () => {
    const reason = prompt('Cancellation reason?')
    if (!reason) return
    try {
      await orderApi.cancel(order.id, reason)
      toast.success('Order cancelled')
      load()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to cancel')
    }
  }

  if (!order) return <Loading />

  const canCancel = ['pending', 'confirmed', 'processing'].includes(order.order_status)
  
  // 🔴 Smart Calculation (Removes the backend forced 5% tax from Total)
  const orderTax = parseFloat(order.tax || 0)
  const actualGrandTotal = parseFloat(order.grand_total) - orderTax

  return (
    <div className="space-y-6 pb-10">
      
      {/* 1. Header Section */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-900">Order {order.order_number}</h1>
          <p className="text-sm text-gray-500 mt-1">Placed on {formatDateTime(order.created_at)}</p>
        </div>
        <div className="flex gap-2">
          <span className="px-3 py-1.5 text-xs font-bold rounded-lg bg-blue-50 text-blue-700 capitalize border border-blue-100">
            {order.order_status.replace(/_/g, ' ')}
          </span>
          <span className={`px-3 py-1.5 text-xs font-bold rounded-lg border capitalize ${
            order.payment_status === 'paid' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-orange-50 text-orange-700 border-orange-100'
          }`}>
            {order.payment_status}
          </span>
        </div>
      </div>

      {/* 2. Items List */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h2 className="font-bold text-gray-800 text-lg mb-4 border-b pb-2">Purchased Items</h2>
        <div className="space-y-4">
          {order.items?.map((item: any) => {
            const variantText = item.variant_name || item.variant_details?.name || item.variant?.variant_name || null

            return (
              <div key={item.id} className="flex gap-4 border-b border-gray-50 pb-4 last:border-b-0 last:pb-0">
                <div className="w-20 h-20 bg-gray-50 rounded-lg border border-gray-100 overflow-hidden shrink-0 flex items-center justify-center">
                  {item.product_image ? (
                    <img src={item.product_image} alt={item.product_name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xs text-gray-400">No Image</span>
                  )}
                </div>
                
                <div className="flex-1 flex flex-col">
                  <Link to={`/products/${item.product?.slug || item.product}`} className="font-semibold text-gray-800 hover:text-primary-600 line-clamp-2">
                    {item.product_name}
                  </Link>
                  
                  {variantText && (
                    <div className="mt-1 mb-1">
                      <span className="inline-block bg-purple-50 text-purple-700 border border-purple-100 text-[10px] uppercase font-bold px-2 py-0.5 rounded">
                        {variantText}
                      </span>
                    </div>
                  )}
                  
                  <p className="text-xs text-gray-500 font-mono mt-auto">{item.product_sku}</p>
                  <div className="text-sm font-medium text-gray-700 mt-1">
                    Qty: {item.quantity} <span className="mx-1 text-gray-400">×</span> {formatPrice(item.price || item.unit_price)}
                  </div>
                </div>
                
                <div className="font-bold text-gray-900 flex items-center">
                  {formatPrice(item.total_price || item.line_total)}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* 3. Address and Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="font-bold text-gray-800 text-lg mb-4 border-b pb-2">Shipping Address</h2>
          <div className="text-sm text-gray-700 space-y-1">
            <p className="font-bold text-base mb-2">{order.shipping_address?.full_name}</p>
            <p>{order.shipping_address?.address_line}</p>
            <p>{order.shipping_address?.city}{order.shipping_address?.postal_code ? ` - ${order.shipping_address.postal_code}` : ''}</p>
            <p>{order.shipping_address?.country}</p>
            <p className="pt-2 font-medium">📞 {order.shipping_address?.phone}</p>
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="font-bold text-gray-800 text-lg mb-4 border-b pb-2">Payment Summary</h2>
          <div className="text-sm space-y-2 text-gray-600">
            <div className="flex justify-between"><span>Subtotal</span><span className="font-medium text-gray-900">{formatPrice(order.subtotal)}</span></div>
            {parseFloat(order.discount) > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatPrice(order.discount)}</span></div>}
            <div className="flex justify-between"><span>Shipping</span><span className="font-medium text-gray-900">{formatPrice(order.shipping_cost)}</span></div>
            
            {/* 🔴 TAX LINE REMOVED */}
            
            <div className="flex justify-between font-bold text-lg text-primary-700 border-t border-gray-100 pt-3 mt-1">
              <span>Total Paid</span>
              <span>{formatPrice(actualGrandTotal)}</span> {/* 🔴 Showing Tax-Free Total */}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Timeline */}
      {order.status_history && order.status_history.length > 0 && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="font-bold text-gray-800 text-lg mb-4 border-b pb-2">Order Timeline</h2>
          <div className="space-y-3">
            {order.status_history.map((h: any, index: number) => (
              <div key={h.id} className="flex gap-4 relative">
                {index !== order.status_history.length - 1 && <div className="absolute left-1.5 top-6 bottom-[-16px] w-0.5 bg-gray-200"></div>}
                <div className="w-3 h-3 rounded-full bg-primary-500 mt-1.5 relative z-10 ring-4 ring-white"></div>
                <div className="flex-1 pb-1">
                  <p className="font-bold text-sm text-gray-900 capitalize">{h.status.replace(/_/g, ' ')}</p>
                  <p className="text-xs text-gray-500">{formatDateTime(h.created_at)}</p>
                  {h.note && <p className="text-sm mt-1 text-gray-600 bg-gray-50 p-2 rounded">{h.note}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Actions */}
      <div className="flex flex-wrap gap-3">
        {order.invoice?.pdf_file && (
          <a href={order.invoice.pdf_file} target="_blank" rel="noopener noreferrer" className="btn-primary shadow-md hover:shadow-lg">
            Download Invoice PDF
          </a>
        )}
        {canCancel && (
          <button onClick={handleCancel} className="bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 px-6 py-2 rounded-lg font-bold transition">
            Cancel Order
          </button>
        )}
      </div>
    </div>
  )
}