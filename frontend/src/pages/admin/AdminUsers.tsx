import { useEffect, useState } from 'react'
import { adminUserApi } from '@/services/admin.api'
import DataTable from '@/components/admin/DataTable'
import { formatDate } from '@/utils/format'
import { FiLock, FiUserX, FiUserCheck } from 'react-icons/fi'
import toast from 'react-hot-toast'

export default function AdminUsers() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [role, setRole] = useState('')
  const [search, setSearch] = useState('')

  const load = () => {
    setLoading(true)
    const params: any = { page_size: 50 }
    if (role) params.role = role
    if (search) params.search = search
    adminUserApi.list(params).then((r) => setItems(r.data.results || [])).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [role, search])

  const suspend = async (id: number) => { await adminUserApi.suspend(id); toast.success('Suspended'); load() }
  const activate = async (id: number) => { await adminUserApi.activate(id); toast.success('Activated'); load() }
  const unlock = async (id: number) => { await adminUserApi.unlock(id); toast.success('Unlocked'); load() }

  const columns = [
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone', render: (u: any) => u.phone || '-' },
    { key: 'role', label: 'Role', render: (u: any) => <span className="capitalize text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded">{u.role}</span> },
    { key: 'is_active', label: 'Active', render: (u: any) => u.is_active ? '✓' : '✗' },
    { key: 'is_email_verified', label: 'Verified', render: (u: any) => u.is_email_verified ? '✓' : '✗' },
    { key: 'last_login', label: 'Last Login', render: (u: any) => u.last_login ? formatDate(u.last_login) : 'Never' },
    { key: 'failed_login_attempts', label: 'Failed', render: (u: any) => u.failed_login_attempts || 0 },
    {
      key: 'actions', label: 'Actions', render: (u: any) => (
        <div className="flex gap-2">
          {u.is_active ? (
            <button onClick={() => suspend(u.id)} className="text-red-600" title="Suspend"><FiUserX /></button>
          ) : (
            <button onClick={() => activate(u.id)} className="text-green-600" title="Activate"><FiUserCheck /></button>
          )}
          <button onClick={() => unlock(u.id)} className="text-blue-600" title="Unlock"><FiLock /></button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Users & Roles</h1>
      <div className="bg-white p-4 rounded-lg shadow-sm flex gap-3 flex-wrap">
        <input placeholder="Search email or phone..." value={search} onChange={(e) => setSearch(e.target.value)} className="input-field max-w-xs" />
        <select value={role} onChange={(e) => setRole(e.target.value)} className="input-field max-w-xs">
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="customer">Customer</option>
          <option value="staff">Staff</option>
        </select>
      </div>
      <DataTable columns={columns} data={items} loading={loading} />
    </div>
  )
}
