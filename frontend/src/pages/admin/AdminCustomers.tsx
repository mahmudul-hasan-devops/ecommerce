import { useEffect, useState } from 'react'
import { adminCustomerApi, adminUserApi } from '@/services/admin.api'
import DataTable from '@/components/admin/DataTable'
import { formatPrice, formatDate } from '@/utils/format'
import toast from 'react-hot-toast'
import { FiLock, FiUserX, FiUserCheck } from 'react-icons/fi'

export default function AdminCustomers() {
  const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const load = () => {
    setLoading(true)
    adminCustomerApi.list({ search, page_size: 50 })
      .then((r) => setCustomers(r.data.results || []))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [search])

  const suspend = async (userId: number) => {
    await adminUserApi.suspend(userId)
    toast.success('Customer suspended')
    load()
  }

  const activate = async (userId: number) => {
    await adminUserApi.activate(userId)
    toast.success('Customer activated')
    load()
  }

  const unlock = async (userId: number) => {
    await adminUserApi.unlock(userId)
    toast.success('Account unlocked')
    load()
  }

  const columns = [
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone', render: (c: any) => c.phone || '-' },
    { key: 'name', label: 'Name', render: (c: any) => `${c.first_name || ''} ${c.last_name || ''}`.trim() || '-' },
    { key: 'total_orders', label: 'Orders' },
    { key: 'total_spent', label: 'Total Spent', render: (c: any) => formatPrice(c.total_spent) },
    { key: 'is_active', label: 'Status', render: (c: any) => c.is_active ? <span className="text-green-600 text-xs">Active</span> : <span className="text-red-600 text-xs">Suspended</span> },
    { key: 'created_at', label: 'Joined', render: (c: any) => formatDate(c.created_at) },
    {
      key: 'actions', label: 'Actions', render: (c: any) => (
        <div className="flex gap-2">
          {c.is_active ? (
            <button onClick={() => suspend(c.id)} className="text-red-600" title="Suspend"><FiUserX /></button>
          ) : (
            <button onClick={() => activate(c.id)} className="text-green-600" title="Activate"><FiUserCheck /></button>
          )}
          <button onClick={() => unlock(c.id)} className="text-blue-600" title="Unlock"><FiLock /></button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Customers</h1>
      <div className="bg-white rounded-lg p-4 shadow-sm">
        <input
          placeholder="Search email, phone, name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field max-w-md"
        />
      </div>
      <DataTable columns={columns} data={customers} loading={loading} />
    </div>
  )
}
