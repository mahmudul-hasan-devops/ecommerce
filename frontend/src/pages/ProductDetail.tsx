import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { publicApi } from '@/services/api'
import { addToCart } from '@/store/slices/cartSlice'
import { addToWishlist } from '@/store/slices/wishlistSlice'
import ProductGrid from '@/components/products/ProductGrid'
import { formatPrice } from '@/utils/format'
import { FiHeart, FiShoppingCart, FiShield, FiRefreshCw, FiCheckCircle, FiMinus, FiPlus, FiStar } from 'react-icons/fi'
import toast from 'react-hot-toast'
import type { AppDispatch, RootState } from '@/store'

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const dispatch = useDispatch<AppDispatch>()
  
  const { isAuthenticated } = useSelector((state: RootState) => state.auth || {})
  
  // Data States
  const [product, setProduct] = useState<any>(null)
  const [relatedProducts, setRelatedProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  // UI States
  const [activeImage, setActiveImage] = useState<string>('')
  const [quantity, setQuantity] = useState<number>(1)
  const [activeTab, setActiveTab] = useState<string>('description')
  
  // Variant States
  const [availableOptions, setAvailableOptions] = useState<Record<string, string[]>>({})
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({})
  const [currentVariant, setCurrentVariant] = useState<any>(null)

  // Helper Function for Array Extraction
  const extractArray = (res: any) => {
    if (Array.isArray(res?.data?.results)) return res.data.results
    if (Array.isArray(res?.data?.data)) return res.data.data
    if (Array.isArray(res?.data)) return res.data
    return []
  }

  useEffect(() => {
    if (!slug) return
    window.scrollTo(0, 0)
    setLoading(true)

    // Fetch Product Data Safely
    publicApi.get(`/products/${slug}/`)
      .then((res) => {
        const data = res.data?.data || res.data
        setProduct(data)
        
        // Set Default Image
        if (data.primary_image) setActiveImage(data.primary_image)
        else if (data.images && data.images.length > 0) setActiveImage(data.images[0].image)

        // Parse Variants Safely
        if (data.product_type === 'variable' && Array.isArray(data.variants) && data.variants.length > 0) {
          const optionsMap: Record<string, Set<string>> = {}
          
          data.variants.forEach((v: any) => {
            let attrObj = {}
            if (typeof v.attributes === 'string') {
              try { attrObj = JSON.parse(v.attributes) } catch { attrObj = {} }
            } else {
              attrObj = v.attributes || {}
            }

            Object.entries(attrObj).forEach(([key, val]) => {
              if (!optionsMap[key]) optionsMap[key] = new Set()
              optionsMap[key].add(String(val))
            })
          })
          
          const parsedOptions: Record<string, string[]> = {}
          const initialSelection: Record<string, string> = {}
          
          Object.entries(optionsMap).forEach(([key, valSet]) => {
            parsedOptions[key] = Array.from(valSet)
            initialSelection[key] = Array.from(valSet)[0] 
          })
          
          setAvailableOptions(parsedOptions)
          setSelectedOptions(initialSelection)
        } else {
          setAvailableOptions({})
          setSelectedOptions({})
          setCurrentVariant(null)
        }

        // Fetch Related Products (Smart Logic)
        const catId = data.category?.id || data.category
        if (catId) {
          publicApi.get(`/products/?category=${catId}&limit=10`)
            .then((catRes) => {
              let list = extractArray(catRes)
              list = list.filter((p: any) => p.slug !== slug)
              
              if (list.length === 0) {
                publicApi.get(`/products/?limit=10`).then((fbRes) => {
                  const fbList = extractArray(fbRes)
                  setRelatedProducts(fbList.filter((p: any) => p.slug !== slug).slice(0, 5))
                }).catch(() => {})
              } else {
                setRelatedProducts(list.slice(0, 5))
              }
            })
            .catch(() => {})
        }
      })
      .catch((err) => {
        console.error("Product load error:", err)
        navigate('/404')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [slug, navigate])

  // Track Variant Changes
  useEffect(() => {
    if (product?.product_type === 'variable' && Array.isArray(product.variants)) {
      const match = product.variants.find((v: any) => {
        let attrObj = {}
        if (typeof v.attributes === 'string') {
          try { attrObj = JSON.parse(v.attributes) } catch { attrObj = {} }
        } else {
          attrObj = v.attributes || {}
        }
        return JSON.stringify(attrObj) === JSON.stringify(selectedOptions)
      })

      setCurrentVariant(match || null)
      if (match && match.image) setActiveImage(match.image)
    }
  }, [selectedOptions, product])

  // Handlers
  const handleOptionClick = (key: string, value: string) => {
    setSelectedOptions({ ...selectedOptions, [key]: value })
    setQuantity(1) 
  }

  const handleAddToCart = () => {
    if (product.product_type === 'variable' && !currentVariant) {
      toast.error('Please select all options before adding to cart')
      return
    }

    const payload = {
      product_id: product.id,
      variant_id: currentVariant?.id || undefined,
      quantity
    }
    dispatch(addToCart(payload))
  }

  const handleBuyNow = () => {
    if (product.product_type === 'variable' && !currentVariant) {
      toast.error('Please select all options before buying')
      return
    }

    const payload = {
      product_id: product.id,
      variant_id: currentVariant?.id || undefined,
      quantity
    }
    
    // আপনার অরিজিনাল .unwrap() লজিক
    dispatch(addToCart(payload))
      .unwrap()
      .then(() => {
        navigate('/checkout')
      })
      .catch((err: any) => {
        console.error("Buy Now Error:", err)
        toast.error('Failed to process. Please try again.')
      })
  }

  const handleAddToWishlist = async () => {
    if (!isAuthenticated) { 
      toast.error("Please login to add to wishlist")
      return 
    }
    dispatch(addToWishlist(product.id))
  }

  // Safe Math Parsers
  const safeFloat = (val: any) => {
    const parsed = parseFloat(val)
    return isNaN(parsed) ? 0 : parsed
  }
  const safeInt = (val: any) => {
    const parsed = parseInt(val, 10)
    return isNaN(parsed) ? 0 : parsed
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-white"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div></div>
  }

  if (!product) return null

  // Pricing & Stock Smart Calculations
  const currentPrice = currentVariant ? safeFloat(currentVariant.final_price) : safeFloat(product.effective_price || product.discount_price || product.price)
  const oldPrice = currentVariant ? null : (safeFloat(product.discount_price) > 0 ? safeFloat(product.price) : null)
  const currentStock = currentVariant ? safeInt(currentVariant.stock) : safeInt(product.stock_quantity || product.stock)
  const currentSku = currentVariant ? currentVariant.variant_sku : product.sku
  const hasDiscount = oldPrice !== null && oldPrice > currentPrice
  const isInStock = currentStock > 0

  return (
    <div className="bg-gray-50 pb-12">
      
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-3 text-sm text-gray-500 flex gap-2 overflow-x-auto whitespace-nowrap">
          <Link to="/" className="hover:text-primary-600">Home</Link> / 
          <Link to="/products" className="hover:text-primary-600">Products</Link> / 
          {product.category?.name && <><Link to={`/categories/${product.category.slug || product.category.id}`} className="hover:text-primary-600">{product.category.name}</Link> / </>}
          <span className="text-gray-800 font-medium truncate">{product.name}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex flex-col lg:flex-row">
            
            {/* ========================================== */}
            {/* LEFT: IMAGE GALLERY */}
            {/* ========================================== */}
            <div className="w-full lg:w-5/12 p-6 lg:p-10 border-b lg:border-b-0 lg:border-r border-gray-100 flex flex-col items-center">
              <div className="w-full aspect-square bg-gray-50 rounded-xl overflow-hidden mb-6 border border-gray-100 flex items-center justify-center relative">
                {activeImage ? (
                  <img src={activeImage} alt={product.name} className="w-full h-full object-contain mix-blend-multiply" />
                ) : (
                  <span className="text-gray-400 font-medium">No Image Available</span>
                )}
                
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                  {hasDiscount && <span className="bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">Sale</span>}
                  {product.is_new_arrival && <span className="bg-blue-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">NEW</span>}
                </div>
              </div>

              {Array.isArray(product.images) && product.images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto w-full pb-2 custom-scrollbar">
                  {product.images.map((img: any) => (
                    <button 
                      key={img.id} 
                      onClick={() => setActiveImage(img.image)}
                      className={`w-16 h-16 rounded-lg border-2 overflow-hidden shrink-0 transition-all outline-none ${activeImage === img.image ? 'border-primary-600 shadow-md' : 'border-transparent hover:border-gray-300'}`}
                    >
                      <img src={img.image} className="w-full h-full object-cover mix-blend-multiply bg-gray-50" alt="" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ========================================== */}
            {/* RIGHT: PRODUCT INFO */}
            {/* ========================================== */}
            <div className="w-full lg:w-7/12 p-6 lg:p-10">
              {product.brand_name && <p className="text-sm font-bold text-primary-600 uppercase tracking-wider mb-2">{product.brand_name}</p>}
              
              <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 leading-tight mb-3">
                {product.name}
              </h1>

              <div className="flex flex-wrap items-center gap-4 mb-6">
                <div className="flex items-center text-yellow-400 text-sm">
                  {[...Array(5)].map((_, i) => <FiStar key={i} className={i < Math.round(product.rating_avg || 0) ? "fill-current" : "text-gray-300"} />)}
                  <span className="text-gray-500 ml-2 font-medium">({product.rating_count || 0} reviews)</span>
                </div>
                <div className="hidden md:block w-1 h-1 bg-gray-300 rounded-full"></div>
                <div className="text-sm text-gray-500 font-mono bg-gray-50 px-2 py-1 rounded border border-gray-100">
                  SKU: <span className="font-bold text-gray-800">{currentSku || 'N/A'}</span>
                </div>
              </div>

              {/* Price Block */}
              <div className="flex items-end gap-3 mb-6 bg-gray-50 p-4 rounded-xl border border-gray-100 w-fit">
                <span className="text-3xl font-black text-gray-900">{formatPrice(currentPrice)}</span>
                {hasDiscount && (
                  <span className="text-lg text-gray-400 line-through mb-1 font-medium">{formatPrice(oldPrice)}</span>
                )}
              </div>

              {product.short_description && (
                <p className="text-gray-600 leading-relaxed mb-6">
                  {product.short_description}
                </p>
              )}

              {/* VARIANTS SELECTOR */}
              {product.product_type === 'variable' && Object.keys(availableOptions).length > 0 && (
                <div className="space-y-5 mb-8 border-t border-b border-gray-100 py-6">
                  {Object.entries(availableOptions).map(([optionName, values]: [string, string[]]) => (
                    <div key={optionName}>
                      <h3 className="text-sm font-bold text-gray-900 mb-3 capitalize">{optionName}</h3>
                      <div className="flex flex-wrap gap-3">
                        {values.map((val: string) => {
                          const isSelected = selectedOptions[optionName] === val
                          return (
                            <button
                              key={val}
                              onClick={() => handleOptionClick(optionName, val)}
                              className={`px-5 py-2.5 rounded-lg font-bold text-sm transition-all outline-none ${
                                isSelected 
                                  ? 'bg-gray-900 text-white shadow-md ring-2 ring-gray-900 ring-offset-2' 
                                  : 'border border-gray-200 text-gray-700 hover:border-gray-400 bg-white'
                              }`}
                            >
                              {val}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* CART ACTIONS */}
              <div className="space-y-5 mb-8">
                <div className="flex items-center gap-3">
                  {isInStock ? (
                    <span className="flex items-center gap-1.5 text-sm font-bold text-green-700 bg-green-50 px-3 py-1.5 rounded-lg border border-green-200">
                      <FiCheckCircle /> In Stock ({currentStock} available)
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 text-sm font-bold text-red-600 bg-red-50 px-3 py-1.5 rounded-lg border border-red-200">
                      <FiCheckCircle /> Out of Stock
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center border border-gray-300 rounded-lg h-12 bg-white w-32 shrink-0">
                    <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-full flex items-center justify-center text-gray-500 hover:text-primary-600 outline-none"><FiMinus /></button>
                    <input type="number" readOnly value={quantity} className="flex-1 w-full text-center font-bold text-gray-900 bg-transparent outline-none p-0 border-none" />
                    <button onClick={() => setQuantity(Math.min(currentStock, quantity + 1))} disabled={quantity >= currentStock} className="w-10 h-full flex items-center justify-center text-gray-500 hover:text-primary-600 disabled:opacity-30 outline-none"><FiPlus /></button>
                  </div>
                  
                  <button 
                    onClick={handleAddToCart}
                    disabled={!isInStock}
                    className="flex-1 h-12 bg-gray-900 text-white font-bold rounded-lg hover:bg-black transition-all disabled:bg-gray-300 disabled:text-gray-500 flex items-center justify-center gap-2 outline-none min-w-[140px]"
                  >
                    <FiShoppingCart size={18} /> {isInStock ? 'Add to Cart' : 'Out of Stock'}
                  </button>

                  <button 
                    onClick={handleBuyNow}
                    disabled={!isInStock}
                    className="flex-1 h-12 bg-primary-600 text-white font-bold rounded-lg shadow-lg hover:bg-primary-700 hover:shadow-xl transition-all disabled:bg-gray-300 disabled:text-gray-500 disabled:shadow-none outline-none min-w-[140px]"
                  >
                    Buy Now
                  </button>

                  {isAuthenticated && (
                    <button onClick={handleAddToWishlist} className="w-12 h-12 flex items-center justify-center border border-gray-300 rounded-lg text-gray-600 hover:text-red-500 hover:border-red-500 hover:bg-red-50 transition-all outline-none bg-white shadow-sm shrink-0">
                      <FiHeart size={20} />
                    </button>
                  )}
                </div>
              </div>

              {/* Guarantees */}
              <div className="grid grid-cols-2 gap-4 pt-6 border-t border-gray-100">
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0"><FiShield size={20} /></div>
                  <div><p className="font-bold text-gray-900 leading-tight">Warranty</p><p className="text-xs">{product.warranty_info || '100% Authentic Product'}</p></div>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <div className="w-10 h-10 rounded-full bg-green-50 text-green-600 flex items-center justify-center shrink-0"><FiRefreshCw size={20} /></div>
                  <div><p className="font-bold text-gray-900 leading-tight">Return Policy</p><p className="text-xs">{product.return_policy || '7 Days Easy Return'}</p></div>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* ========================================== */}
        {/* TABS SECTION */}
        {/* ========================================== */}
        <div className="mt-8 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex border-b border-gray-100 overflow-x-auto custom-scrollbar">
            {['description', 'specifications', 'features'].map(tab => (
              <button 
                key={tab} 
                onClick={() => setActiveTab(tab)}
                className={`px-8 py-4 font-bold text-sm uppercase tracking-wide whitespace-nowrap transition-colors outline-none ${activeTab === tab ? 'bg-primary-50 text-primary-700 border-b-2 border-primary-600' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'}`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="p-6 md:p-10 min-h-[300px]">
            {activeTab === 'description' && (
              <div className="prose max-w-none text-gray-600" dangerouslySetInnerHTML={{ __html: product.description || '<p>No description provided for this product.</p>' }} />
            )}
            
            {activeTab === 'specifications' && (
              <div>
                {product.specifications && typeof product.specifications === 'object' && Object.keys(product.specifications).length > 0 ? (
                  <table className="w-full md:w-2/3 text-sm text-left border border-gray-100 rounded-lg overflow-hidden">
                    <tbody className="divide-y divide-gray-100">
                      {Object.entries(product.specifications).map(([key, val]: any, idx) => (
                        <tr key={idx} className={idx % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                          <td className="py-3 px-4 font-bold text-gray-800 w-1/3">{key}</td>
                          <td className="py-3 px-4 text-gray-600">{val}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-gray-500">No specifications provided.</p>
                )}
              </div>
            )}

            {activeTab === 'features' && (
              <div>
                {Array.isArray(product.features) && product.features.length > 0 ? (
                  <ul className="space-y-3">
                    {product.features.map((feature: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-3 text-gray-700">
                        <FiCheckCircle className="text-green-500 mt-1 shrink-0" size={18} />
                        <span className="leading-relaxed">{feature}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500">No key features listed.</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ========================================== */}
        {/* RELATED PRODUCTS */}
        {/* ========================================== */}
        {relatedProducts.length > 0 && (
          <div className="mt-16">
            <div className="flex items-center justify-between mb-6 border-b border-gray-200 pb-2">
              <h2 className="text-2xl font-bold text-gray-900 tracking-tight">You May Also Like</h2>
              {product.category && (
                <Link to={`/categories/${product.category.slug || product.category.id}`} className="text-sm font-bold text-primary-600 hover:text-primary-800 hover:underline">
                  View More
                </Link>
              )}
            </div>
            <ProductGrid products={relatedProducts} />
          </div>
        )}

      </div>
    </div>
  )
}