import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { checkoutApi, shippingApi, couponApi } from '@/services/checkout.api'
import { paymentApi } from '@/services/order.api'
import { profileApi } from '@/services/profile.api'
import { fetchCart } from '@/store/slices/cartSlice'
import { useAuth } from '@/hooks/useAuth'
import { formatPrice } from '@/utils/format'
import toast from 'react-hot-toast'
import type { Address, ShippingMethod } from '@/types'
import type { RootState, AppDispatch } from '@/store'

const emptyAddress: any = {
  email: '', full_name: '', phone: '', country: 'Bangladesh', city: '', address_line: '', division: '', area: '', postal_code: '', landmark: '',
}

export default function CheckoutPage() {
  const cart = useSelector((s: RootState) => s.cart.cart)
  const { isAuthenticated, user } = useAuth()
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([])
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null)
  const [shippingAddress, setShippingAddress] = useState<any>(emptyAddress)
  const [shippingMethods, setShippingMethods] = useState<ShippingMethod[]>([])
  const [selectedShippingId, setSelectedShippingId] = useState<number | null>(null)
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [couponCode, setCouponCode] = useState('')
  const [couponApplied, setCouponApplied] = useState<{ discount_amount: string } | null>(null)
  const [notes, setNotes] = useState('')
  const [placing, setPlacing] = useState(false)

  useEffect(() => {
    if (!cart || cart.items.length === 0) {
      navigate('/cart')
      return
    }

    if (isAuthenticated) {
      profileApi.addresses().then((r) => {
        const list = r.data.results || r.data || []
        setSavedAddresses(list)
        const def = list.find((a: Address) => a.is_default) || list[0]
        if (def) {
          setSelectedAddressId(def.id!)
          setShippingAddress({ ...def, email: user?.email || '' })
        }
      }).catch(() => {})
    }

    shippingApi.methods().then((r) => {
      const list = r.data.results || r.data || []
      setShippingMethods(list)
      if (list[0]) setSelectedShippingId(list[0].id)
    }).catch(() => {})
  }, [cart, navigate, isAuthenticated, user])

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return
    try {
      const { data } = await couponApi.validate(couponCode)
      setCouponApplied(data.data)
      toast.success('Coupon applied')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Invalid coupon')
      setCouponApplied(null)
    }
  }

  const handlePlaceOrder = async () => {
    if (!selectedShippingId) { toast.error('Select a shipping method'); return }
    
    if (!isAuthenticated && !shippingAddress.email) {
      toast.error('Email address is required for order updates'); return
    }

    if (!shippingAddress.full_name || !shippingAddress.address_line || !shippingAddress.phone || !shippingAddress.city) {
      toast.error('Please complete all required shipping address fields'); return
    }

    setPlacing(true)
    try {
      // 🔴 Checkout Payload
      const { data: initData } = await checkoutApi.initiate({
        shipping_address: shippingAddress,
        billing_address: shippingAddress,
        shipping_method_id: selectedShippingId,
        payment_method: paymentMethod,
        coupon_code: couponApplied ? couponCode : '',
        notes,
        tax_amount: 0,
        tax_rate: 0,
        // 🔴 নিশ্চিত করা হচ্ছে যে কার্টের ডাটাগুলো অর্ডারে যাচ্ছে
        items: (cart?.items || []).map((item: any) => ({
          product_id: item.product_id || item.product.id,
          variant_id: item.variant_id || item.variant?.id || null, // 🔴 Variant ID
          quantity: item.quantity
        }))
      })
      
      const checkoutId = initData.data.id
      const { data: confirmData } = await checkoutApi.confirm(checkoutId)
      const order = confirmData.data

      if (paymentMethod === 'cod') {
        toast.success('Order placed successfully')
        dispatch(fetchCart())
        navigate(`/payment/success?order=${order.order_number}`)
      } else {
        const { data: payData } = await paymentApi.initiate(order.id)
        const paymentUrl = payData.data.gateway_response?.payment_url
        if (paymentUrl) {
          window.location.href = paymentUrl
        } else {
          toast.error('Payment gateway not available')
          navigate(`/payment/failed?order=${order.order_number}`)
        }
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Checkout failed')
    } finally {
      setPlacing(false)
    }
  }

  if (!cart) return null

  const selectedShipping = shippingMethods.find((m) => m.id === selectedShippingId)
  const subtotal = parseFloat(cart.subtotal)
  const discount = couponApplied ? parseFloat(couponApplied.discount_amount) : 0
  const shippingCost = selectedShipping ? parseFloat(selectedShipping.base_cost) : 0
  
  // 🔴 Hardcoded 5% Tax removed. Tax is now exactly 0
  const tax = 0 
  
  const total = subtotal - discount + shippingCost + tax

  const addressFormInputs = (
    <div className="grid grid-cols-2 gap-3 mt-3">
      {!isAuthenticated && (
        <input 
          type="email" 
          required
          className="input-field col-span-2" 
          placeholder="Email Address (Required for Order Updates)" 
          value={shippingAddress.email || ''} 
          onChange={(e) => setShippingAddress({ ...shippingAddress, email: e.target.value })} 
        />
      )}
      <input className="input-field" placeholder="Full Name" value={shippingAddress.full_name || ''} onChange={(e) => setShippingAddress({ ...shippingAddress, full_name: e.target.value })} />
      <input className="input-field" placeholder="Phone" value={shippingAddress.phone || ''} onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })} />
      <input className="input-field" placeholder="Country" value={shippingAddress.country || ''} onChange={(e) => setShippingAddress({ ...shippingAddress, country: e.target.value })} />
      <input className="input-field" placeholder="City" value={shippingAddress.city || ''} onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })} />
      <input className="input-field" placeholder="Postal Code" value={shippingAddress.postal_code || ''} onChange={(e) => setShippingAddress({ ...shippingAddress, postal_code: e.target.value })} />
      <input className="input-field" placeholder="Division" value={shippingAddress.division || ''} onChange={(e) => setShippingAddress({ ...shippingAddress, division: e.target.value })} />
      <textarea className="input-field col-span-2" placeholder="Full Address Line" value={shippingAddress.address_line || ''} onChange={(e) => setShippingAddress({ ...shippingAddress, address_line: e.target.value })} />
    </div>
  )

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Checkout</h1>
      <div className="flex mb-6 border-b overflow-x-auto">
        {['Address', 'Shipping', 'Payment', 'Review'].map((label, i) => (
          <div key={label} className={`px-4 py-2 border-b-2 whitespace-nowrap ${step === i + 1 ? 'border-primary-600 text-primary-600 font-semibold' : 'border-transparent text-gray-500'}`}>
            {i + 1}. {label}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-6 space-y-4">
          
          {step === 1 && (
            <>
              <h2 className="text-lg font-semibold">Shipping Address</h2>
              
              {isAuthenticated && savedAddresses.length > 0 ? (
                <>
                  <div className="space-y-2">
                    {savedAddresses.map((a) => (
                      <label key={a.id} className="flex items-start gap-3 border rounded-lg p-3 cursor-pointer hover:bg-gray-50 transition">
                        <input
                          type="radio"
                          checked={selectedAddressId === a.id}
                          onChange={() => { setSelectedAddressId(a.id!); setShippingAddress({ ...a, email: user?.email || '' }) }}
                          className="mt-1"
                        />
                        <div className="text-sm">
                          <p className="font-medium text-gray-900">{a.full_name} <span className="text-gray-500 font-normal">({a.label})</span></p>
                          <p className="text-gray-600">{a.address_line}, {a.city}, {a.country}</p>
                          <p className="text-gray-600">{a.phone}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                  <details className="border rounded-lg p-3 mt-4">
                    <summary className="cursor-pointer font-medium text-sm text-primary-600">Or enter a new address</summary>
                    {addressFormInputs}
                  </details>
                </>
              ) : (
                <div className="bg-gray-50 p-4 rounded-lg border">
                  {!isAuthenticated && <p className="text-sm text-gray-600 mb-4">Checking out as a guest. <a href="/login" className="text-primary-600 hover:underline">Log in</a> for a faster checkout.</p>}
                  {addressFormInputs}
                </div>
              )}
              
              <button onClick={() => setStep(2)} className="btn-primary mt-4">Continue to Shipping</button>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="text-lg font-semibold">Shipping Method</h2>
              <div className="space-y-3">
                {shippingMethods.map((m) => (
                  <label key={m.id} className="flex items-start gap-3 border rounded-lg p-4 cursor-pointer hover:bg-gray-50 transition">
                    <input type="radio" checked={selectedShippingId === m.id} onChange={() => setSelectedShippingId(m.id)} className="mt-1" />
                    <div className="flex-1 text-sm">
                      <p className="font-medium text-gray-900">{m.name}</p>
                      <p className="text-gray-500">{m.estimated_days_min}-{m.estimated_days_max} business days</p>
                    </div>
                    <p className="font-bold text-gray-900">{formatPrice(m.base_cost)}</p>
                  </label>
                ))}
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setStep(1)} className="btn-outline">Back</button>
                <button onClick={() => setStep(3)} className="btn-primary">Continue to Payment</button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="text-lg font-semibold">Payment Method</h2>
              <div className="space-y-3">
                {[
                  { v: 'cod', label: 'Cash on Delivery', desc: 'Pay when your order arrives.' },
                  { v: 'sslcommerz', label: 'SSLCommerz', desc: 'Cards, Mobile Banking, Net Banking.' },
                  { v: 'bkash', label: 'bKash', desc: 'Pay securely via bKash.' },
                  { v: 'stripe', label: 'Stripe', desc: 'International Credit/Debit Card.' },
                ].map((p) => (
                  <label key={p.v} className="flex items-center gap-3 border rounded-lg p-4 cursor-pointer hover:bg-gray-50 transition">
                    <input type="radio" checked={paymentMethod === p.v} onChange={() => setPaymentMethod(p.v)} className="mt-1" />
                    <div>
                      <p className="font-medium text-gray-900">{p.label}</p>
                      <p className="text-sm text-gray-500">{p.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setStep(2)} className="btn-outline">Back</button>
                <button onClick={() => setStep(4)} className="btn-primary">Review Order</button>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <h2 className="text-lg font-semibold">Review Your Order</h2>
              <div className="bg-gray-50 rounded-lg p-4 space-y-4 border">
                <div>
                  <p className="font-medium text-sm text-gray-900">Shipping to:</p>
                  <p className="text-sm text-gray-600">{shippingAddress.full_name}</p>
                  <p className="text-sm text-gray-600">{shippingAddress.address_line}, {shippingAddress.city}</p>
                  {!isAuthenticated && <p className="text-sm text-gray-600">{shippingAddress.email}</p>}
                </div>
                <div className="border-t pt-4">
                  <p className="font-medium text-sm text-gray-900">Shipping Method:</p>
                  <p className="text-sm text-gray-600">{selectedShipping?.name}</p>
                </div>
                <div className="border-t pt-4">
                  <p className="font-medium text-sm text-gray-900">Payment Method:</p>
                  <p className="text-sm text-gray-600 capitalize">{paymentMethod}</p>
                </div>
              </div>
              <div className="mt-4">
                <label className="label">Order notes (optional)</label>
                <textarea className="input-field" rows={3} placeholder="Any special instructions?" value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setStep(3)} className="btn-outline">Back</button>
                <button onClick={handlePlaceOrder} disabled={placing} className="btn-primary flex-1">
                  {placing ? 'Processing...' : 'Place Order Now'}
                </button>
              </div>
            </>
          )}
        </div>

        <div className="card p-6 h-fit sticky top-20 border shadow-sm">
          <h3 className="font-semibold text-lg mb-4">Order Summary</h3>
          <div className="space-y-3">
            {cart.items.map((i: any) => (
              <div key={i.id} className="flex justify-between items-start text-sm">
                <div className="flex-1 pr-4">
                  <span className="font-medium text-gray-900">{i.product_name}</span>
                  {/* 🔴 Variant support in Cart Summary */}
                  {i.variant_name && <span className="block text-gray-500 text-xs mt-0.5"><span className="bg-gray-100 px-1.5 py-0.5 rounded border">{i.variant_name}</span></span>}
                  <span className="text-gray-500 text-xs block mt-1">Qty: {i.quantity}</span>
                </div>
                <span className="font-medium">{formatPrice(i.line_total)}</span>
              </div>
            ))}
          </div>
          
          <hr className="my-4" />
          
          <div className="flex gap-2 mb-4">
            <input className="input-field text-sm" placeholder="Coupon code" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} />
            <button onClick={handleApplyCoupon} className="btn-secondary text-sm px-4">Apply</button>
          </div>
          
          <div className="text-sm space-y-2 text-gray-600">
            <div className="flex justify-between"><span>Subtotal</span><span className="font-medium text-gray-900">{formatPrice(subtotal)}</span></div>
            {discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatPrice(discount)}</span></div>}
            <div className="flex justify-between"><span>Shipping</span><span className="font-medium text-gray-900">{formatPrice(shippingCost)}</span></div>
            
            {/* 🔴 Tax Line Removed Completely */}
            
            <div className="flex justify-between font-bold text-lg text-gray-900 border-t pt-3 mt-3">
              <span>Total</span>
              <span className="text-primary-600">{formatPrice(total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}