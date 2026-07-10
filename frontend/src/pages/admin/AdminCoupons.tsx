import { useEffect, useState } from 'react'
import { adminCouponApi } from '@/services/admin.api'
import DataTable from '@/components/admin/DataTable'
import Modal from '@/components/admin/Modal'
import { formatDate } from '@/utils/format'
import { FiPlus, FiEdit, FiTrash2 } from 'react-icons/fi'
import toast from 'react-hot-toast'

const emptyCoupon = {
  code: '', name: '', description: '', discount_type: 'percentage',
  discount_value: 0, minimum_order: 0, maximum_discount: null,
  usage_limit: null, usage_limit_per_user: 1,
  valid_from: new Date().toISOString().slice(0, 16),
  expiry_date: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 16),
  is_active: true,
}

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<any>(null)

  const load = () => {
    setLoading(true)
    adminCouponApi.list().then((r) => setCoupons(r.data.results || [])).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const openCreate = () => setEditing({ ...emptyCoupon })
  const openEdit = (c: any) => setEditing({ ...c })

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editing.id) await adminCouponApi.update(editing.code, editing)
      else await adminCouponApi.create(editing)
      toast.success('Saved')
      setEditing(null)
      load()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Save failed')
    }
  }

  const handleDelete = async (code: string) => {
    if (!confirm('Delete coupon?')) return
    await adminCouponApi.delete(code)
    toast.success('Deleted')
    load()
  }

  const columns = [
    { key: 'code', label: 'Code' },
    { key: 'name', label: 'Name' },
    { key: 'discount_type', label: 'Type' },
    { key: 'discount_value', label: 'Value' },
    { key: 'used_count', label: 'Used' },
    { key: 'expiry_date', label: 'Expires', render: (c: any) => formatDate(c.expiry_date) },
    { key: 'is_active', label: 'Active', render: (c: any) => c.is_active ? '✓' : '✗' },
    {
      key: 'actions', label: 'Actions', render: (c: any) => (
        <div className="flex gap-2">
          <button onClick={() => openEdit(c)} className="text-blue-600" title="Edit"><FiEdit /></button>
          <button onClick={() => handleDelete(c.code)} className="text-red-600" title="Delete"><FiTrash2 /></button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Coupons</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <FiPlus /> Add Coupon
        </button>
      </div>
      <DataTable columns={columns} data={coupons} loading={loading} />

      <Modal isOpen={!!editing} onClose={() => setEditing(null)} title={editing?.id ? 'Edit Coupon' : 'Add Coupon'} size="lg">
        {editing && (
          <form onSubmit={handleSave} className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Code</label>
              <input required className="input-field" value={editing.code} onChange={(e) => setEditing({ ...editing, code: e.target.value.toUpperCase() })} disabled={!!editing.id} />
            </div>
            <div>
              <label className="label">Name</label>
              <input required className="input-field" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            </div>
            <div>
              <label className="label">Type</label>
              <select className="input-field" value={editing.discount_type} onChange={(e) => setEditing({ ...editing, discount_type: e.target.value })}>
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed Amount</option>
                <option value="free_shipping">Free Shipping</option>
              </select>
            </div>
            <div>
              <label className="label">Discount Value</label>
              <input type="number" step="0.01" required className="input-field" value={editing.discount_value} onChange={(e) => setEditing({ ...editing, discount_value: parseFloat(e.target.value) })} />
            </div>
            <div>
              <label className="label">Min Order</label>
              <input type="number" step="0.01" className="input-field" value={editing.minimum_order} onChange={(e) => setEditing({ ...editing, minimum_order: parseFloat(e.target.value) })} />
            </div>
            <div>
              <label className="label">Max Discount</label>
              <input type="number" step="0.01" className="input-field" value={editing.maximum_discount || ''} onChange={(e) => setEditing({ ...editing, maximum_discount: e.target.value ? parseFloat(e.target.value) : null })} />
            </div>
            <div>
              <label className="label">Usage Limit (total)</label>
              <input type="number" className="input-field" value={editing.usage_limit || ''} onChange={(e) => setEditing({ ...editing, usage_limit: e.target.value ? parseInt(e.target.value) : null })} />
            </div>
            <div>
              <label className="label">Per User Limit</label>
              <input type="number" className="input-field" value={editing.usage_limit_per_user} onChange={(e) => setEditing({ ...editing, usage_limit_per_user: parseInt(e.target.value) || 1 })} />
            </div>
            <div>
              <label className="label">Valid From</label>
              <input type="datetime-local" className="input-field" value={editing.valid_from?.slice(0, 16)} onChange={(e) => setEditing({ ...editing, valid_from: e.target.value })} />
            </div>
            <div>
              <label className="label">Expiry Date</label>
              <input type="datetime-local" required className="input-field" value={editing.expiry_date?.slice(0, 16)} onChange={(e) => setEditing({ ...editing, expiry_date: e.target.value })} />
            </div>
            <div className="col-span-2">
              <label className="label">Description</label>
              <textarea className="input-field" value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </div>
            <label className="col-span-2 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={!!editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} /> Active
            </label>
            <div className="col-span-2 flex justify-end gap-2 border-t pt-3">
              <button type="button" onClick={() => setEditing(null)} className="btn-outline">Cancel</button>
              <button type="submit" className="btn-primary">Save</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}
