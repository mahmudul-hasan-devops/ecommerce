import { useEffect, useState } from 'react'
import { notificationApi } from '@/services/profile.api'
import { formatDateTime } from '@/utils/format'

export default function NotificationsPage() {
  const [items, setItems] = useState<any[]>([])

  const load = () => notificationApi.list().then((r) => setItems(r.data.results || []))

  useEffect(() => { load() }, [])

  const markAll = async () => {
    await notificationApi.markAllRead()
    load()
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <h1 className="text-xl font-bold">Notifications</h1>
        <button onClick={markAll} className="btn-outline text-sm">Mark all read</button>
      </div>
      {items.length === 0 ? (
        <div className="card p-6 text-center text-gray-500">No notifications.</div>
      ) : (
        <div className="space-y-2">
          {items.map((n) => (
            <div key={n.id} className={`card p-4 ${n.is_read ? '' : 'border-l-4 border-primary-500'}`}>
              <div className="flex justify-between">
                <p className="font-medium">{n.title}</p>
                <span className="text-xs text-gray-500">{formatDateTime(n.created_at)}</span>
              </div>
              <p className="text-sm text-gray-600 mt-1">{n.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
