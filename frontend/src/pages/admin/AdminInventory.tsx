import { useEffect, useState } from 'react'
import { adminProductApi } from '@/services/admin.api'
import DataTable from '@/components/admin/DataTable'
import Modal from '@/components/admin/Modal'
import { formatPrice } from '@/utils/format'
import { FiEdit, FiAlertCircle } from 'react-icons/fi'
import toast from 'react-hot-toast'

export default function AdminInventory() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all') // all, low_stock, out_of_stock
  const [editing, setEditing] = useState<any>(null)

  const load = () => {
    setLoading(true)
    const params: any = { page_size: 100, search }
    if (filter === 'low_stock') params.low_stock = true
    if (filter === 'out_of_stock') params.out_of_stock = true
    
    adminProductApi.list(params)
      .then((r) => {
        // 🔴 Safe Data Extraction to prevent .map is not a function error
        const fetchedData = Array.isArray(r.data?.results) ? r.data.results 
                          : Array.isArray(r.data?.data) ? r.data.data 
                          : Array.isArray(r.data) ? r.data : []
        setItems(fetchedData)
      })
      .catch(() => toast.error('Failed to load inventory'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [search, filter])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const formData = new FormData()
      formData.append('stock', editing.stock.toString())
      formData.append('low_stock_threshold', editing.low_stock_threshold.toString())

      // 🔴 Make sure we don't send unwanted fields that might cause 400 Bad Request
      await adminProductApi.update(editing.slug, formData)
      toast.success('Inventory updated successfully')
      setEditing(null)
      load()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update inventory')
    }
  }

  const columns = [
    { key: 'name', label: 'Product', render: (p: any) => <span className="font-semibold text-gray-800 line-clamp-1">{p.name}</span> },
    { key: 'sku', label: 'SKU', render: (p: any) => <span className="text-xs font-mono bg-gray-100 px-2 py-1 rounded">{p.sku || 'N/A'}</span> },
    { key: 'price', label: 'Price', render: (p: any) => formatPrice(p.price) },
    { 
      key: 'stock', label: 'Stock', render: (p: any) => {
        const stock = parseInt(p.stock) || 0
        const threshold = parseInt(p.low_stock_threshold) || 5
        const isOutOfStock = stock <= 0
        const isLowStock = stock > 0 && stock <= threshold

        return (
          <span className={`px-2.5 py-1 rounded text-xs font-bold flex items-center gap-1 w-fit ${
            isOutOfStock ? 'bg-red-50 text-red-600 border border-red-100' : 
            isLowStock ? 'bg-orange-50 text-orange-600 border border-orange-100' : 
            'bg-green-50 text-green-600 border border-green-100'
          }`}>
            {isOutOfStock || isLowStock ? <FiAlertCircle size={12} /> : null}
            {p.product_type === 'variable' ? 'Variants' : stock}
          </span>
        )
      }
    },
    { key: 'low_stock_threshold', label: 'Alert At', render: (p: any) => <span className="text-gray-500">{p.low_stock_threshold || 5}</span> },
    {
      key: 'actions', label: 'Actions', render: (p: any) => (
        p.product_type === 'variable' ? (
          <span className="text-[10px] bg-purple-100 text-purple-700 px-2 py-1 rounded font-bold uppercase">Go to Products</span>
        ) : (
          <button onClick={() => setEditing({ ...p, stock: p.stock ?? 0, low_stock_threshold: p.low_stock_threshold ?? 5 })} className="text-blue-600 bg-blue-50 p-1.5 rounded hover:bg-blue-100 transition" title="Update Stock">
            <FiEdit size={16} />
          </button>
        )
      ),
    },
  ]

  return (
    <div className="space-y-4 pb-10">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Inventory Management</h1>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex flex-wrap gap-4 items-center justify-between">
        <div className="relative max-w-sm w-full">
          <input
            type="text"
            placeholder="Search by Product Name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 pl-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
          />
        </div>
        
        <div className="flex gap-2 bg-gray-50 p-1 rounded-lg border border-gray-200">
          <button onClick={() => setFilter('all')} className={`px-4 py-1.5 text-sm font-semibold rounded-md transition ${filter === 'all' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-800'}`}>All Items</button>
          <button onClick={() => setFilter('low_stock')} className={`px-4 py-1.5 text-sm font-semibold rounded-md transition ${filter === 'low_stock' ? 'bg-orange-50 text-orange-600 shadow-sm border border-orange-100' : 'text-gray-500 hover:text-orange-600'}`}>Low Stock</button>
          <button onClick={() => setFilter('out_of_stock')} className={`px-4 py-1.5 text-sm font-semibold rounded-md transition ${filter === 'out_of_stock' ? 'bg-red-50 text-red-600 shadow-sm border border-red-100' : 'text-gray-500 hover:text-red-600'}`}>Out of Stock</button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <DataTable columns={columns} data={items} loading={loading} />
      </div>

      <Modal isOpen={!!editing} onClose={() => setEditing(null)} title="Update Inventory" size="md">
        {editing && (
          <form onSubmit={handleSave} className="space-y-5 mt-2">
            
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 mb-4 flex gap-4 items-center">
              {editing.primary_image && <img src={editing.primary_image} alt="" className="w-12 h-12 rounded object-cover border" />}
              <div>
                <p className="font-bold text-gray-800 line-clamp-1">{editing.name}</p>
                <p className="text-xs text-gray-500 font-mono mt-0.5">SKU: {editing.sku || 'N/A'}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-5">
              <div>
                <label className="label text-blue-800 font-bold">Available Quantity</label>
                <input required type="number" min="0" className="input-field font-bold text-lg bg-blue-50 border-blue-200 text-blue-900 text-center" value={editing.stock} onChange={(e) => setEditing({ ...editing, stock: parseInt(e.target.value) || 0 })} />
              </div>
              <div>
                <label className="label text-orange-800 font-bold">Low Stock Alert At</label>
                <input required type="number" min="0" className="input-field font-bold text-lg bg-orange-50 border-orange-200 text-orange-900 text-center" value={editing.low_stock_threshold} onChange={(e) => setEditing({ ...editing, low_stock_threshold: parseInt(e.target.value) || 0 })} />
              </div>
            </div>
            
            <div className="flex justify-end gap-3 border-t border-gray-100 pt-5 mt-2">
              <button type="button" onClick={() => setEditing(null)} className="btn-outline px-6 py-2">Cancel</button>
              <button type="submit" className="btn-primary px-8 py-2 font-bold shadow-md hover:shadow-lg transition-transform hover:-translate-y-0.5">Update Stock</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}