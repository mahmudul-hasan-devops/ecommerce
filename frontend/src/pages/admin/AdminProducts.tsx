import { useEffect, useState } from 'react'
import { FiEdit, FiTrash2, FiPlus, FiCopy, FiArchive, FiCheckCircle, FiImage, FiX, FiLayers } from 'react-icons/fi'
import { adminProductApi, adminCategoryApi, adminBrandApi } from '@/services/admin.api'
import DataTable from '@/components/admin/DataTable'
import StatusBadge from '@/components/admin/StatusBadge'
import Modal from '@/components/admin/Modal'
import { formatPrice } from '@/utils/format'
import toast from 'react-hot-toast'

export default function AdminProducts() {
  const [products, setProducts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [brands, setBrands] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  
  // Tab State
  const [activeTab, setActiveTab] = useState('basic')
  
  // Variant Generator States
  const [options, setOptions] = useState<any[]>([]) // e.g. [{ name: 'Size', values: ['S', 'M'] }]
  const [optionInputs, setOptionInputs] = useState<any>({})

  // ==========================================
  // DATA FETCHING
  // ==========================================
  const load = () => {
    setLoading(true)
    adminProductApi.list({ search, page_size: 100 })
      .then((r) => setProducts(r.data.results || []))
      .catch((err) => console.error("Failed to load products:", err))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    adminCategoryApi.list().then((r) => setCategories(r.data.results || []))
    adminBrandApi.list().then((r) => setBrands(r.data.results || []))
  }, [])

  useEffect(() => { load() }, [search])

  // ==========================================
  // FORM OPEN HANDLERS
  // ==========================================
  const openCreate = () => {
    setEditing({
      name: '', category: '', brand: '', product_type: 'simple',
      short_description: '', description: '', 
      price: '', compare_at_price: '', discount_price: '', cost_price: '', tax_rate: 0,
      sku: '', barcode: '', stock: 0, low_stock_threshold: 5, weight: '',
      meta_title: '', meta_description: '', meta_keywords: '',
      status: 'draft', is_featured: false, is_new_arrival: false, is_best_seller: false,
      primary_image: null, additional_images: [],
      features: [''], specifications: [{ key: '', value: '' }],
      variants: [] 
    })
    setOptions([{ name: 'Size', values: [] }])
    setOptionInputs({})
    setActiveTab('basic')
    setModalOpen(true)
  }

  const openEdit = (product: any) => {
    // Parse Specs
    const specsArray = product.specifications && typeof product.specifications === 'object'
      ? Object.entries(product.specifications).map(([key, value]) => ({ key, value }))
      : [{ key: '', value: '' }]

    // 🔴 Safe Parsing for Variants
    const existingVariants = Array.isArray(product.variants) ? product.variants.map((v: any) => {
      let attrObj = {}
      if (typeof v.attributes === 'string') {
        try { attrObj = JSON.parse(v.attributes) } catch { attrObj = {} }
      } else {
        attrObj = v.attributes || {}
      }
      
      return {
        ...v, 
        stock: v.stock ?? 0,
        attributes_obj: attrObj,
        attributes_list: Object.entries(attrObj).map(([key, value]) => ({ key, value: String(value) }))
      }
    }) : []

    setEditing({ 
      ...product, 
      category: product.category?.id || product.category || '', 
      brand: product.brand?.id || product.brand || '',
      product_type: product.product_type || 'simple',
      features: Array.isArray(product.features) && product.features.length > 0 ? product.features : [''],
      specifications: specsArray.length > 0 ? specsArray : [{ key: '', value: '' }],
      variants: existingVariants,
      additional_images: [] 
    })
    
    // 🔴 Populate Options Generator for Edit Mode
    if (product.product_type === 'variable' && existingVariants.length > 0) {
      const extractedOptions: any = {}
      existingVariants.forEach((v: any) => {
        Object.entries(v.attributes_obj).forEach(([key, val]) => {
          if (!extractedOptions[key]) extractedOptions[key] = new Set()
          extractedOptions[key].add(val)
        })
      })
      const optionsArr = Object.entries(extractedOptions).map(([name, valuesSet]: any) => ({
        name, values: Array.from(valuesSet)
      }))
      setOptions(optionsArr.length > 0 ? optionsArr : [{ name: 'Size', values: [] }])
    } else {
      setOptions([{ name: 'Size', values: [] }])
    }

    setOptionInputs({})
    setActiveTab('basic')
    setModalOpen(true)
  }

  // ==========================================
  // VARIANT GENERATOR LOGIC
  // ==========================================
  const handleAddOption = () => {
    if (options.length >= 3) {
      toast.error('Maximum 3 options allowed (e.g. Size, Color, Material)')
      return
    }
    setOptions([...options, { name: '', values: [] }])
  }

  const handleOptionNameChange = (index: number, name: string) => {
    const newOptions = [...options]
    newOptions[index].name = name
    setOptions(newOptions)
  }

  const handleAddOptionValue = (index: number) => {
    const val = (optionInputs[index] || '').trim()
    if (val && !options[index].values.includes(val)) {
      const newOptions = [...options]
      newOptions[index].values.push(val)
      setOptions(newOptions)
    }
    setOptionInputs({ ...optionInputs, [index]: '' })
  }

  const removeOptionValue = (optIndex: number, valIndex: number) => {
    const newOptions = [...options]
    newOptions[optIndex].values.splice(valIndex, 1)
    setOptions(newOptions)
  }

  const generateVariants = () => {
    const validOptions = options.filter(o => o.name.trim() !== '' && o.values.length > 0)
    if (validOptions.length === 0) {
      toast.error("Please add at least one option with values!")
      return
    }

    const cartesian = (...a: any) => a.reduce((a: any, b: any) => a.flatMap((d: any) => b.map((e: any) => [d, e].flat())))
    const combinations = validOptions.length === 1 
      ? validOptions[0].values.map((v: string) => [v])
      : cartesian(...validOptions.map(o => o.values))

    const newVariants = combinations.map((combo: any, index: number) => {
      const comboArr = Array.isArray(combo) ? combo : [combo]
      const attributes_obj: any = {}
      let variantName = ''
      
      validOptions.forEach((opt, i) => {
        attributes_obj[opt.name] = comboArr[i]
        variantName += (i === 0 ? '' : ' / ') + comboArr[i]
      })

      const existing = editing.variants.find((ev: any) => JSON.stringify(ev.attributes_obj) === JSON.stringify(attributes_obj))
      
      return existing ? existing : {
        id: `temp-${index}`,
        variant_name: variantName,
        variant_sku: `${editing.sku || 'SKU'}-${variantName.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()}`,
        price_adjustment: 0,
        stock: 0,
        barcode: '',
        attributes_obj: attributes_obj,
        attributes_list: Object.entries(attributes_obj).map(([key, value]) => ({ key, value: String(value) }))
      }
    })

    setEditing({ ...editing, variants: newVariants })
    toast.success(`${newVariants.length} variants generated!`)
  }

  const handleVariantFieldChange = (index: number, field: string, value: any) => {
    const updatedVariants = [...editing.variants]
    updatedVariants[index][field] = value
    setEditing({ ...editing, variants: updatedVariants })
  }

  const handleVariantAttributeChange = (vIndex: number, attrIndex: number, key: string, value: string) => {
    const newVariants = [...editing.variants]
    newVariants[vIndex].attributes_list[attrIndex][key] = value
    setEditing({ ...editing, variants: newVariants })
  }

  const removeVariantRow = (index: number) => {
    const updatedVariants = [...editing.variants]
    updatedVariants.splice(index, 1)
    setEditing({ ...editing, variants: updatedVariants })
  }

  // ==========================================
  // DYNAMIC ARRAYS (FEATURES & SPECS)
  // ==========================================
  const handleArrayChange = (field: 'features' | 'specifications', index: number, subField: string | null, value: string) => {
    const arr = [...editing[field]]
    if (subField) arr[index][subField] = value
    else arr[index] = value
    setEditing({ ...editing, [field]: arr })
  }
  const addArrayItem = (field: 'features' | 'specifications', emptyItem: any) => setEditing({ ...editing, [field]: [...editing[field], emptyItem] })
  const removeArrayItem = (field: 'features' | 'specifications', index: number, emptyItem: any) => {
    const arr = editing[field].filter((_: any, i: number) => i !== index)
    setEditing({ ...editing, [field]: arr.length ? arr : [emptyItem] })
  }

  // ==========================================
  // PAYLOAD SUBMISSION
  // ==========================================
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const formData = new FormData()
      
      const allowedKeys = [
        'name', 'product_type', 'category', 'brand', 'short_description', 'description', 
        'price', 'discount_price', 'cost_price', 'compare_at_price', 'tax_rate',
        'sku', 'barcode', 'stock', 'low_stock_threshold', 'weight',
        'meta_title', 'meta_description', 'meta_keywords',
        'status', 'is_featured', 'is_new_arrival', 'is_best_seller'
      ]

      allowedKeys.forEach((key) => {
        const value = editing[key]
        if (typeof value === 'boolean') formData.append(key, value ? 'true' : 'false')
        else if (value !== null && value !== undefined && value !== '') formData.append(key, String(value))
      })

      // Features & Specs
      const cleanFeatures = editing.features.filter((f: string) => f.trim() !== '')
      formData.append('features', JSON.stringify(cleanFeatures))

      const specsObj: any = {}
      editing.specifications.forEach((s: any) => { if (s.key.trim() && s.value.trim()) specsObj[s.key.trim()] = s.value.trim() })
      formData.append('specifications', JSON.stringify(specsObj))

      // 🔴 Append Parsed Variants
      if (editing.product_type === 'variable' && editing.variants.length > 0) {
        const finalVariants = editing.variants.map((v: any) => {
          const attrObj: any = {}
          v.attributes_list.forEach((a: any) => { if (a.key.trim() && a.value.trim()) attrObj[a.key.trim()] = a.value.trim() })
          return {
            variant_sku: v.variant_sku,
            variant_name: v.variant_name,
            price_adjustment: parseFloat(v.price_adjustment) || 0,
            stock: parseInt(v.stock) || 0,
            barcode: v.barcode || '',
            attributes: attrObj
          }
        })
        formData.append('variants_data', JSON.stringify(finalVariants))
      }

      // Images
      if (editing.primary_image instanceof File) formData.append('primary_image', editing.primary_image)
      if (editing.additional_images && editing.additional_images.length > 0) {
        Array.from(editing.additional_images).forEach((file: any) => formData.append('uploaded_images', file))
      }

      if (editing.slug) {
        await adminProductApi.update(editing.slug, formData)
        toast.success('Product updated successfully')
      } else {
        await adminProductApi.create(formData)
        toast.success('Product created successfully')
      }
      
      setModalOpen(false)
      load()
    } catch (err: any) {
      const errorData = err.response?.data
      console.error("API Error Details:", errorData)
      let errorMsg = 'Failed to save product'
      if (errorData && errorData.errors && typeof errorData.errors === 'object') {
        errorMsg = Object.entries(errorData.errors).map(([k, v]: any) => `${k.toUpperCase()}: ${Array.isArray(v) ? v[0] : v}`).join('\n')
      } else if (typeof errorData === 'object' && errorData !== null) {
        const filteredEntries = Object.entries(errorData).filter(([k]) => k !== 'success' && k !== 'message' && k !== 'status_code')
        if (filteredEntries.length > 0) {
            errorMsg = filteredEntries.map(([k, v]: any) => `${k.toUpperCase()}: ${Array.isArray(v) ? v[0] : v}`).join('\n')
        } else if (errorData.message) errorMsg = errorData.message
      }
      toast.error(errorMsg, { duration: 6000 })
    }
  }

  // ==========================================
  // QUICK ACTIONS
  // ==========================================
  const handleDelete = async (slug: string) => { if (!confirm('Delete this product?')) return; await adminProductApi.delete(slug).then(() => { toast.success('Deleted'); load() }).catch(() => toast.error('Failed to delete')) }
  const handlePublish = async (slug: string) => adminProductApi.publish(slug).then(() => { toast.success('Published'); load() })
  const handleArchive = async (slug: string) => adminProductApi.archive(slug).then(() => { toast.success('Archived'); load() })
  const handleDuplicate = async (slug: string) => adminProductApi.duplicate(slug).then(() => { toast.success('Duplicated'); load() })

  const columns = [
    {
      key: 'image', label: 'Image', render: (p: any) => (
        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-50 rounded-lg overflow-hidden flex items-center justify-center border border-gray-200 flex-shrink-0">
          {p.primary_image ? <img src={p.primary_image} alt="" className="w-full h-full object-cover" /> : <FiImage className="text-gray-300" size={16} />}
        </div>
      ),
    },
    { key: 'name', label: 'Product Name', render: (p: any) => (
      <div>
        <span className="line-clamp-1 font-semibold text-gray-800 text-sm sm:text-base">{p.name}</span>
        {p.product_type === 'variable' && <span className="text-[8px] sm:text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded font-bold uppercase mt-0.5 inline-block">Variable</span>}
      </div>
    )},
    { key: 'sku', label: 'SKU', render: (p: any) => <span className="text-[10px] sm:text-xs font-mono bg-gray-100 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded text-gray-600 border border-gray-200 truncate max-w-[60px] sm:max-w-none inline-block">{p.sku || 'Auto'}</span> },
    { key: 'stock', label: 'Stock', render: (p: any) => (
      <span className={`font-bold px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded text-[10px] sm:text-xs ${p.stock <= (p.low_stock_threshold || 5) ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-green-50 text-green-600 border border-green-100'}`}>
        {p.product_type === 'variable' ? 'Var' : (p.stock ?? 0)}
      </span>
    )},
    { key: 'price', label: 'Price', render: (p: any) => <span className="font-bold text-gray-800 text-sm sm:text-base">{formatPrice(p.price)}</span> },
    { key: 'status', label: 'Status', render: (p: any) => <StatusBadge status={p.status} /> },
    {
      key: 'actions', label: 'Actions', render: (p: any) => (
        <div className="flex gap-1 sm:gap-2 flex-wrap">
          <button onClick={() => openEdit(p)} className="text-blue-600 hover:bg-blue-50 p-1 sm:p-1.5 rounded transition" title="Edit"><FiEdit size={14} className="sm:w-4 sm:h-4" /></button>
          <button onClick={() => handleDuplicate(p.slug)} className="text-purple-600 hover:bg-purple-50 p-1 sm:p-1.5 rounded transition" title="Duplicate"><FiCopy size={14} className="sm:w-4 sm:h-4" /></button>
          {p.status === 'draft' && <button onClick={() => handlePublish(p.slug)} className="text-green-600 hover:bg-green-50 p-1 sm:p-1.5 rounded transition" title="Publish"><FiCheckCircle size={14} className="sm:w-4 sm:h-4" /></button>}
          {p.status === 'published' && <button onClick={() => handleArchive(p.slug)} className="text-orange-600 hover:bg-orange-50 p-1 sm:p-1.5 rounded transition" title="Archive"><FiArchive size={14} className="sm:w-4 sm:h-4" /></button>}
          <button onClick={() => handleDelete(p.slug)} className="text-red-500 hover:bg-red-50 p-1 sm:p-1.5 rounded transition" title="Delete"><FiTrash2 size={14} className="sm:w-4 sm:h-4" /></button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-3 sm:space-y-4 pb-6 sm:pb-10 px-2 sm:px-0">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Products Catalog</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2 w-full sm:w-auto justify-center shadow-sm hover:shadow-md transition-all duration-300 text-sm sm:text-base py-2 sm:py-2.5">
          <FiPlus className="w-4 h-4 sm:w-5 sm:h-5" /> Add Product
        </button>
      </div>

      <div className="bg-white rounded-xl p-3 sm:p-4 shadow-sm border border-gray-100">
        <input 
          type="text" 
          placeholder="Search products..." 
          value={search} 
          onChange={(e) => setSearch(e.target.value)} 
          className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 pl-3 sm:pl-4 pr-3 sm:pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all" 
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <DataTable columns={columns} data={products} loading={loading} />
      </div>

      {/* ========================================== */}
      {/* CREATE / EDIT MODAL WITH TABS */}
      {/* ========================================== */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing?.slug ? 'Update Product Details' : 'Create New Product'} size="xl">
        {editing && (
          <form onSubmit={handleSave} className="flex flex-col max-h-[85vh] bg-gray-50 -mx-2 sm:-mx-4 -mb-2 sm:-mb-4 mt-2">
            
            {/* TABS NAVIGATION */}
            <div className="flex gap-1 sm:gap-2 px-3 sm:px-6 pt-2 bg-white border-b border-gray-200 overflow-x-auto custom-scrollbar shrink-0">
              {['basic', 'pricing', 'features', 'seo', 'visibility'].map(tab => (
                <button 
                  key={tab} 
                  type="button" 
                  onClick={() => setActiveTab(tab)} 
                  className={`py-2 sm:py-3 px-2 sm:px-4 font-bold text-[10px] sm:text-sm border-b-2 capitalize transition-colors whitespace-nowrap outline-none ${activeTab === tab ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
                >
                  {tab}
                </button>
              ))}
              {editing.product_type === 'variable' && (
                <button 
                  type="button" 
                  onClick={() => setActiveTab('variants')} 
                  className={`py-2 sm:py-3 px-2 sm:px-4 font-bold text-[10px] sm:text-sm border-b-2 whitespace-nowrap text-purple-600 transition-colors flex items-center gap-1 outline-none ${activeTab === 'variants' ? 'border-purple-600' : 'border-transparent opacity-70 hover:opacity-100'}`}
                >
                  <FiLayers className="w-3 h-3 sm:w-4 sm:h-4" /> Variants
                </button>
              )}
            </div>

            {/* TABS CONTENT AREA */}
            <div className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-6 space-y-4 sm:space-y-6 custom-scrollbar">
              
              {/* TAB 1: BASIC */}
              <div className={activeTab === 'basic' ? 'block space-y-4 sm:space-y-5' : 'hidden'}>
                <div className="grid grid-cols-1 gap-4 sm:gap-5 bg-white p-4 sm:p-6 rounded-xl border border-gray-100 shadow-sm">
                  <div>
                    <label className="label text-sm sm:text-base">Product Name <span className="text-red-500">*</span></label>
                    <input required className="input-field bg-gray-50 focus:bg-white text-sm sm:text-base" value={editing.name || ''} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                  </div>
                  <div>
                    <label className="label text-sm sm:text-base">Product Type <span className="text-red-500">*</span></label>
                    <select className="input-field bg-primary-50 font-bold border-primary-200 text-primary-800 text-sm sm:text-base" value={editing.product_type || 'simple'} onChange={(e) => {
                      setEditing({ ...editing, product_type: e.target.value })
                    }}>
                      <option value="simple">Simple Product</option>
                      <option value="variable">Variable Product</option>
                    </select>
                  </div>
                  <div>
                    <label className="label text-sm sm:text-base">Category <span className="text-red-500">*</span></label>
                    <select required className="input-field bg-gray-50 focus:bg-white text-sm sm:text-base" value={editing.category || ''} onChange={(e) => setEditing({ ...editing, category: parseInt(e.target.value) })}>
                      <option value="">-- Select Category --</option>
                      {categories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label text-sm sm:text-base">Brand (Optional)</label>
                    <select className="input-field bg-gray-50 focus:bg-white text-sm sm:text-base" value={editing.brand || ''} onChange={(e) => setEditing({ ...editing, brand: e.target.value ? parseInt(e.target.value) : null })}>
                      <option value="">-- No Brand --</option>
                      {brands.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-4 grid grid-cols-1 gap-4 sm:gap-5 mt-2">
                    <div className="p-3 sm:p-4 border border-dashed border-gray-300 rounded-xl bg-gray-50">
                      <label className="label text-xs sm:text-sm">Primary Image</label>
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 mt-2">
                        {editing.primary_image && typeof editing.primary_image === 'string' && <img src={editing.primary_image} className="w-16 h-16 rounded-lg object-cover border shadow-sm flex-shrink-0" />}
                        <input type="file" accept="image/*" className="w-full text-xs sm:text-sm" onChange={(e) => e.target.files?.[0] && setEditing({ ...editing, primary_image: e.target.files[0] })} />
                      </div>
                    </div>
                    <div className="p-3 sm:p-4 border border-dashed border-gray-300 rounded-xl bg-gray-50">
                      <label className="label text-xs sm:text-sm">Gallery Images</label>
                      <input type="file" multiple accept="image/*" className="w-full text-xs sm:text-sm mt-2" onChange={(e) => e.target.files && setEditing({ ...editing, additional_images: e.target.files })} />
                    </div>
                  </div>
                </div>
              </div>

              {/* TAB 2: PRICING */}
              <div className={activeTab === 'pricing' ? 'block space-y-4 sm:space-y-5' : 'hidden'}>
                <div className="grid grid-cols-2 gap-3 sm:gap-4 bg-white p-4 sm:p-6 rounded-xl border border-gray-100 shadow-sm">
                  <div className="col-span-2 sm:col-span-1">
                    <label className="label text-primary-700 font-bold text-xs sm:text-sm">Base Price <span className="text-red-500">*</span></label>
                    <input required type="number" step="0.01" min="0" className="input-field font-bold bg-primary-50 border-primary-200 text-sm sm:text-base" value={editing.price || ''} onChange={(e) => setEditing({ ...editing, price: e.target.value })} />
                  </div>
                  <div><label className="label text-gray-600 text-xs sm:text-sm">Old Price</label><input type="number" step="0.01" min="0" className="input-field bg-gray-50 text-sm sm:text-base" value={editing.compare_at_price || ''} onChange={(e) => setEditing({ ...editing, compare_at_price: e.target.value })} /></div>
                  <div><label className="label text-gray-600 text-xs sm:text-sm">Discount</label><input type="number" step="0.01" min="0" className="input-field bg-gray-50 text-sm sm:text-base" value={editing.discount_price || ''} onChange={(e) => setEditing({ ...editing, discount_price: e.target.value })} /></div>
                  <div><label className="label text-gray-600 text-xs sm:text-sm">Cost Price</label><input type="number" step="0.01" min="0" className="input-field bg-gray-50 text-sm sm:text-base" value={editing.cost_price || ''} onChange={(e) => setEditing({ ...editing, cost_price: e.target.value })} /></div>
                  
                  <div className="col-span-2 sm:col-span-1"><label className="label text-xs sm:text-sm">Base SKU</label><input type="text" className="input-field font-mono bg-gray-50 text-sm sm:text-base" placeholder="Auto" value={editing.sku || ''} onChange={(e) => setEditing({ ...editing, sku: e.target.value })} /></div>
                  <div className="col-span-2 sm:col-span-1"><label className="label text-xs sm:text-sm">Barcode</label><input type="text" className="input-field font-mono bg-gray-50 text-sm sm:text-base" value={editing.barcode || ''} onChange={(e) => setEditing({ ...editing, barcode: e.target.value })} /></div>
                  <div><label className="label text-xs sm:text-sm">Weight (kg)</label><input type="number" step="0.01" min="0" className="input-field bg-gray-50 text-sm sm:text-base" value={editing.weight || ''} onChange={(e) => setEditing({ ...editing, weight: e.target.value })} /></div>
                  <div><label className="label text-xs sm:text-sm">Tax Rate (%)</label><input type="number" step="0.01" min="0" className="input-field bg-gray-50 text-sm sm:text-base" value={editing.tax_rate ?? 0} onChange={(e) => setEditing({ ...editing, tax_rate: parseFloat(e.target.value) || 0 })} /></div>

                  {editing.product_type === 'simple' ? (
                    <div className="col-span-2 bg-blue-50 p-3 sm:p-4 rounded-xl border border-blue-100 flex flex-col sm:flex-row gap-3 sm:gap-5 mt-2">
                      <div className="flex-1"><label className="label text-blue-800 font-bold text-xs sm:text-sm">Total Stock <span className="text-red-500">*</span></label><input required type="number" min="0" className="input-field bg-white font-bold text-blue-900 border-blue-200 text-sm sm:text-base" value={editing.stock ?? 0} onChange={(e) => setEditing({ ...editing, stock: parseInt(e.target.value) || 0 })} /></div>
                      <div className="flex-1"><label className="label text-orange-800 text-xs sm:text-sm">Low Stock Alert</label><input type="number" min="0" className="input-field bg-white border-orange-200 text-sm sm:text-base" value={editing.low_stock_threshold ?? 5} onChange={(e) => setEditing({ ...editing, low_stock_threshold: parseInt(e.target.value) || 0 })} /></div>
                    </div>
                  ) : (
                    <div className="col-span-2 bg-purple-50 text-purple-700 text-xs sm:text-sm font-bold flex items-center justify-center border border-purple-200 rounded-xl p-3 sm:p-4 mt-2">
                      Stock managed per Variant
                    </div>
                  )}
                </div>
              </div>

              {/* 🔴 TAB 3: ADVANCED VARIANTS */}
              <div className={activeTab === 'variants' ? 'block space-y-4 sm:space-y-6' : 'hidden'}>
                
                {/* 1. Variant Generator */}
                <div className="bg-white p-4 sm:p-6 rounded-xl border border-gray-100 shadow-sm">
                  <div className="flex justify-between items-center mb-3 sm:mb-4 border-b pb-2">
                    <h4 className="font-bold text-gray-800 text-sm sm:text-lg">1. Option Generator</h4>
                    <button type="button" onClick={handleAddOption} className="text-primary-600 font-bold text-xs sm:text-sm hover:underline outline-none">+ Add Option</button>
                  </div>
                  
                  <div className="space-y-3 sm:space-y-4">
                    {options.map((opt, oIdx) => (
                      <div key={oIdx} className="flex flex-col gap-3 sm:gap-4 bg-gray-50 p-3 sm:p-4 rounded-lg border border-gray-200">
                        <div className="w-full">
                          <label className="text-xs font-bold text-gray-600 mb-1 block">Option Name</label>
                          <input type="text" placeholder="e.g. Size, Color" className="input-field bg-white py-1.5 sm:py-2 text-sm sm:text-base" value={opt.name} onChange={(e) => handleOptionNameChange(oIdx, e.target.value)} />
                        </div>
                        <div className="flex-1 w-full">
                          <label className="text-xs font-bold text-gray-600 mb-1 block">Option Values</label>
                          <div className="flex flex-col gap-2">
                            <div className="flex gap-2">
                              <input 
                                type="text" 
                                placeholder={opt.values.length === 0 ? "e.g. Red, Blue, XL" : "Add another..."} 
                                className="input-field bg-white py-1.5 sm:py-2 flex-1 text-sm sm:text-base" 
                                value={optionInputs[oIdx] || ''} 
                                onChange={(e) => setOptionInputs({ ...optionInputs, [oIdx]: e.target.value })} 
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault()
                                    handleAddOptionValue(oIdx)
                                  }
                                }} 
                              />
                              <button 
                                type="button"
                                className="bg-primary-100 text-primary-700 px-3 sm:px-4 rounded-lg font-bold hover:bg-primary-200 outline-none transition text-sm sm:text-base"
                                onClick={() => handleAddOptionValue(oIdx)}
                              >
                                Add
                              </button>
                            </div>
                            
                            {opt.values.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 sm:gap-2 mt-1">
                                {opt.values.map((v: string, vIdx: number) => (
                                  <span key={vIdx} className="bg-primary-600 text-white text-[10px] sm:text-xs font-bold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full flex items-center gap-1 shadow-sm">
                                    {v} 
                                    <button type="button" onClick={() => removeOptionValue(oIdx, vIdx)} className="hover:text-red-200 outline-none">
                                      <FiX size={12} className="sm:w-3.5 sm:h-3.5"/>
                                    </button>
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                        <button type="button" onClick={() => { const no = [...options]; no.splice(oIdx, 1); setOptions(no) }} className="text-red-400 hover:text-red-600 p-1.5 sm:p-2 self-end outline-none"><FiTrash2 size={16} className="sm:w-5 sm:h-5" /></button>
                      </div>
                    ))}
                  </div>

                  <button type="button" onClick={generateVariants} disabled={options.length === 0} className="w-full mt-4 sm:mt-5 bg-gray-900 text-white font-bold py-2.5 sm:py-3 rounded-lg hover:bg-black transition-colors disabled:bg-gray-300 outline-none text-sm sm:text-base">
                    Generate Combinations
                  </button>
                </div>

                {/* 2. Generated Variants List */}
                <div className="bg-white p-4 sm:p-6 rounded-xl border border-gray-100 shadow-sm">
                  <div className="flex justify-between items-center mb-3 sm:mb-4 border-b pb-2">
                    <h4 className="font-bold text-gray-800 text-sm sm:text-lg flex items-center gap-2">
                      <span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded text-xs sm:text-sm">{editing.variants.length}</span> Variants
                    </h4>
                    <button type="button" onClick={() => {
                       setEditing({ ...editing, variants: [...editing.variants, { variant_sku: '', variant_name: '', price_adjustment: 0, stock: 0, attributes_list: [{ key: '', value: '' }] }] })
                    }} className="btn-primary py-1 px-2 sm:py-1.5 sm:px-4 text-[10px] sm:text-sm bg-purple-600 hover:bg-purple-700 border-none outline-none">
                      + Add
                    </button>
                  </div>
                  
                  {editing.variants.length > 0 ? (
                    <div className="space-y-3 sm:space-y-4">
                      {editing.variants.map((v: any, index: number) => (
                        <div key={index} className="bg-gray-50 p-3 sm:p-5 rounded-xl border border-gray-200 shadow-sm relative">
                          <button type="button" onClick={() => removeVariantRow(index)} className="absolute top-3 right-3 sm:top-4 sm:right-4 text-red-500 hover:bg-red-50 p-1 sm:p-1.5 rounded outline-none"><FiTrash2 size={14} className="sm:w-4 sm:h-4" /></button>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 pr-6 sm:pr-10">
                            <div className="sm:col-span-1"><label className="label text-[10px] sm:text-xs">Variant Name</label><input placeholder="e.g. Size M" className="input-field py-1 sm:py-1.5 text-xs sm:text-sm bg-white" value={v.variant_name} onChange={(e) => handleVariantFieldChange(index, 'variant_name', e.target.value)} /></div>
                            <div><label className="label text-[10px] sm:text-xs">SKU</label><input placeholder="Auto" className="input-field py-1 sm:py-1.5 text-xs sm:text-sm font-mono bg-white" value={v.variant_sku} onChange={(e) => handleVariantFieldChange(index, 'variant_sku', e.target.value)} /></div>
                            <div><label className="label text-[10px] sm:text-xs text-green-700 font-bold">Price Adj</label><input type="number" step="0.01" className="input-field py-1 sm:py-1.5 text-xs sm:text-sm bg-green-50 border-green-200 font-bold" value={v.price_adjustment} onChange={(e) => handleVariantFieldChange(index, 'price_adjustment', e.target.value)} /></div>
                            <div><label className="label text-[10px] sm:text-xs text-blue-700 font-bold">Stock</label><input type="number" className="input-field py-1 sm:py-1.5 text-xs sm:text-sm bg-blue-50 border-blue-200 font-bold" value={v.stock} onChange={(e) => handleVariantFieldChange(index, 'stock', e.target.value)} /></div>
                            
                            <div className="sm:col-span-2 mt-2 p-2 sm:p-4 bg-white rounded-lg border border-gray-200">
                              <label className="label text-[10px] sm:text-xs font-bold mb-2 text-gray-700">Attributes</label>
                              <div className="space-y-1.5 sm:space-y-2">
                                {v.attributes_list.map((attr: any, aIdx: number) => (
                                  <div key={aIdx} className="flex items-center gap-2 sm:gap-3">
                                    <input placeholder="Key" className="input-field py-0.5 sm:py-1 text-[10px] sm:text-xs w-1/3 bg-gray-50" value={attr.key} onChange={(e) => handleVariantAttributeChange(index, aIdx, 'key', e.target.value)} />
                                    <input placeholder="Value" className="input-field py-0.5 sm:py-1 text-[10px] sm:text-xs flex-1 bg-gray-50" value={attr.value} onChange={(e) => handleVariantAttributeChange(index, aIdx, 'value', e.target.value)} />
                                    <button type="button" onClick={() => { const nv = [...editing.variants]; nv[index].attributes_list.splice(aIdx, 1); setEditing({ ...editing, variants: nv }) }} className="text-red-400 hover:text-red-600 outline-none"><FiX size={12} className="sm:w-4 sm:h-4"/></button>
                                  </div>
                                ))}
                              </div>
                              <button type="button" onClick={() => { const nv = [...editing.variants]; nv[index].attributes_list.push({ key: '', value: '' }); setEditing({ ...editing, variants: nv }) }} className="text-[10px] sm:text-xs text-primary-600 font-bold mt-2 hover:underline outline-none">+ Add Attribute</button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center p-8 sm:p-12 bg-gray-50 border border-dashed border-gray-300 rounded-xl text-gray-500 font-medium text-sm sm:text-base">
                      Generate combinations above
                    </div>
                  )}
                </div>
              </div>

              {/* TAB 4: FEATURES & SPECS */}
              <div className={activeTab === 'features' ? 'block space-y-4 sm:space-y-5' : 'hidden'}>
                <div className="bg-white p-4 sm:p-6 rounded-xl border border-gray-100 shadow-sm grid grid-cols-1 gap-6 sm:gap-8">
                  <div>
                    <div className="flex justify-between items-center mb-2 sm:mb-3">
                      <label className="label text-sm sm:text-base mb-0">Key Features</label>
                      <button type="button" onClick={() => addArrayItem('features', '')} className="text-xs sm:text-sm text-primary-600 font-bold hover:underline outline-none">+ Add</button>
                    </div>
                    <div className="space-y-1.5 sm:space-y-2">
                      {editing.features.map((feature: string, idx: number) => (
                        <div key={idx} className="flex items-center gap-2">
                          <span className="text-gray-400 text-xs sm:text-sm">•</span>
                          <input type="text" className="input-field bg-gray-50 py-1 sm:py-1.5 text-xs sm:text-sm" placeholder="e.g. 1 Year Warranty" value={feature} onChange={(e) => handleArrayChange('features', idx, null, e.target.value)} />
                          <button type="button" onClick={() => removeArrayItem('features', idx, '')} className="text-red-400 outline-none"><FiX size={14} className="sm:w-4 sm:h-4"/></button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-2 sm:mb-3">
                      <label className="label text-sm sm:text-base mb-0">Specifications</label>
                      <button type="button" onClick={() => addArrayItem('specifications', {key:'', value:''})} className="text-xs sm:text-sm text-primary-600 font-bold hover:underline outline-none">+ Add</button>
                    </div>
                    <div className="space-y-1.5 sm:space-y-2">
                      {editing.specifications.map((spec: any, idx: number) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input type="text" className="input-field bg-gray-50 py-1 sm:py-1.5 text-xs sm:text-sm w-1/3" placeholder="Key" value={spec.key} onChange={(e) => handleArrayChange('specifications', idx, 'key', e.target.value)} />
                          <span className="text-gray-400 text-xs">:</span>
                          <input type="text" className="input-field bg-gray-50 py-1 sm:py-1.5 text-xs sm:text-sm flex-1" placeholder="Value" value={spec.value} onChange={(e) => handleArrayChange('specifications', idx, 'value', e.target.value)} />
                          <button type="button" onClick={() => removeArrayItem('specifications', idx, {key:'', value:''})} className="text-red-400 outline-none"><FiX size={14} className="sm:w-4 sm:h-4"/></button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-white p-4 sm:p-6 rounded-xl border border-gray-100 shadow-sm">
                  <label className="label text-sm sm:text-base">Short Description</label>
                  <textarea className="input-field bg-gray-50 mb-3 sm:mb-4 text-sm sm:text-base" rows={2} value={editing.short_description || ''} onChange={(e) => setEditing({ ...editing, short_description: e.target.value })} />
                  <label className="label text-sm sm:text-base">Full Description</label>
                  <textarea className="input-field bg-gray-50 text-sm sm:text-base" rows={4} value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
                </div>
              </div>

              {/* TAB 5: SEO */}
              <div className={activeTab === 'seo' ? 'block space-y-4 sm:space-y-5' : 'hidden'}>
                <div className="bg-white p-4 sm:p-6 rounded-xl border border-gray-100 shadow-sm space-y-3 sm:space-y-4">
                  <div><label className="label text-sm sm:text-base">Meta Title</label><input type="text" className="input-field bg-gray-50 text-sm sm:text-base" value={editing.meta_title || ''} onChange={(e) => setEditing({ ...editing, meta_title: e.target.value })} /></div>
                  <div><label className="label text-sm sm:text-base">Meta Keywords</label><input type="text" placeholder="e.g. smartphone, apple" className="input-field bg-gray-50 text-sm sm:text-base" value={editing.meta_keywords || ''} onChange={(e) => setEditing({ ...editing, meta_keywords: e.target.value })} /></div>
                  <div><label className="label text-sm sm:text-base">Meta Description</label><textarea className="input-field bg-gray-50 text-sm sm:text-base" rows={3} value={editing.meta_description || ''} onChange={(e) => setEditing({ ...editing, meta_description: e.target.value })} /></div>
                </div>
              </div>

              {/* TAB 6: VISIBILITY */}
              <div className={activeTab === 'visibility' ? 'block space-y-4 sm:space-y-5' : 'hidden'}>
                <div className="bg-white p-4 sm:p-6 rounded-xl border border-gray-100 shadow-sm grid grid-cols-1 gap-4 sm:gap-6">
                  <div>
                    <label className="label text-sm sm:text-base">Product Status</label>
                    <select className="input-field bg-gray-50 font-bold text-gray-800 text-sm sm:text-base" value={editing.status || 'draft'} onChange={(e) => setEditing({ ...editing, status: e.target.value })}>
                      <option value="draft">Draft (Hidden)</option>
                      <option value="review">Under Review</option>
                      <option value="published">Published</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-2 sm:gap-3 bg-gray-50 p-3 sm:p-4 rounded-xl border border-gray-100">
                    <label className="flex items-center gap-2 sm:gap-3 cursor-pointer group"><input type="checkbox" checked={!!editing.is_featured} onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })} className="w-4 h-4 text-primary-600 rounded" /> <span className="text-xs sm:text-sm font-medium text-gray-700">Featured</span></label>
                    <label className="flex items-center gap-2 sm:gap-3 cursor-pointer group"><input type="checkbox" checked={!!editing.is_new_arrival} onChange={(e) => setEditing({ ...editing, is_new_arrival: e.target.checked })} className="w-4 h-4 text-primary-600 rounded" /> <span className="text-xs sm:text-sm font-medium text-gray-700">New Arrival</span></label>
                    <label className="flex items-center gap-2 sm:gap-3 cursor-pointer group"><input type="checkbox" checked={!!editing.is_best_seller} onChange={(e) => setEditing({ ...editing, is_best_seller: e.target.checked })} className="w-4 h-4 text-primary-600 rounded" /> <span className="text-xs sm:text-sm font-medium text-gray-700">Best Seller</span></label>
                  </div>
                </div>
              </div>

            </div>

            {/* FORM FOOTER */}
            <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 px-3 sm:px-6 py-3 sm:py-4 bg-white border-t border-gray-200 shrink-0 shadow-[0_-10px_20px_-5px_rgba(0,0,0,0.05)] rounded-b-xl z-20">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-outline px-4 sm:px-6 py-2 sm:py-2.5 font-semibold bg-gray-50 text-sm sm:text-base w-full sm:w-auto order-2 sm:order-1">Cancel</button>
              <button type="submit" className="btn-primary px-6 sm:px-8 py-2 sm:py-2.5 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl font-bold transition-all duration-300 text-sm sm:text-base w-full sm:w-auto order-1 sm:order-2">
                Save Product
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}