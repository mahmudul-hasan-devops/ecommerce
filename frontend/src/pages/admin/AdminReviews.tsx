import { useEffect, useState } from 'react'
import { adminReviewApi } from '@/services/admin.api'
import DataTable from '@/components/admin/DataTable'
import Modal from '@/components/admin/Modal'
import { formatDate } from '@/utils/format'
import { FiCheck, FiX, FiMessageSquare } from 'react-icons/fi'
import toast from 'react-hot-toast'

export default function AdminReviews() {
  const [reviews, setReviews] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'pending'>('pending')
  const [replying, setReplying] = useState<any>(null)
  const [replyText, setReplyText] = useState('')

  const load = () => {
    setLoading(true)
    const params: any = { page_size: 50 }
    if (filter === 'pending') params.approved = false
    adminReviewApi.list(params).then((r) => setReviews(r.data.results || [])).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [filter])

  const approve = async (id: number) => {
    await adminReviewApi.approve(id)
    toast.success('Approved')
    load()
  }

  const reject = async (id: number) => {
    await adminReviewApi.reject(id)
    toast.success('Rejected')
    load()
  }

  const submitReply = async () => {
    if (!replying) return
    try {
      await adminReviewApi.reply(replying.id, replyText)
      toast.success('Reply saved')
      setReplying(null)
      setReplyText('')
      load()
    } catch {
      toast.error('Reply failed')
    }
  }

  const columns = [
    { key: 'product_name', label: 'Product' },
    { key: 'rating', label: 'Rating', render: (r: any) => '★'.repeat(r.rating) },
    { key: 'review', label: 'Review', render: (r: any) => <span className="line-clamp-2 text-xs">{r.title}: {r.review}</span> },
    { key: 'customer', label: 'Customer', render: (r: any) => r.customer_name || `User #${r.customer}` },
    { key: 'created_at', label: 'Date', render: (r: any) => formatDate(r.created_at) },
    { key: 'approved', label: 'Status', render: (r: any) => r.approved ? <span className="text-green-600 text-xs">Approved</span> : <span className="text-yellow-600 text-xs">Pending</span> },
    {
      key: 'actions', label: 'Actions', render: (r: any) => (
        <div className="flex gap-2">
          {!r.approved && <button onClick={() => approve(r.id)} className="text-green-600" title="Approve"><FiCheck /></button>}
          <button onClick={() => reject(r.id)} className="text-red-600" title="Reject"><FiX /></button>
          <button onClick={() => { setReplying(r); setReplyText(r.admin_reply || '') }} className="text-blue-600" title="Reply"><FiMessageSquare /></button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Reviews</h1>
        <div className="flex gap-2">
          <button onClick={() => setFilter('pending')} className={`px-3 py-1 rounded ${filter === 'pending' ? 'bg-yellow-500 text-white' : 'bg-white border'}`}>Pending</button>
          <button onClick={() => setFilter('all')} className={`px-3 py-1 rounded ${filter === 'all' ? 'bg-primary-600 text-white' : 'bg-white border'}`}>All</button>
        </div>
      </div>
      <DataTable columns={columns} data={reviews} loading={loading} />

      <Modal isOpen={!!replying} onClose={() => setReplying(null)} title="Reply to Review">
        {replying && (
          <div className="space-y-3">
            <div className="bg-gray-50 p-3 rounded text-sm">
              <p className="font-semibold">{replying.title}</p>
              <p>{replying.review}</p>
              <p className="text-xs text-gray-500 mt-1">{'★'.repeat(replying.rating)} — {replying.customer_name}</p>
            </div>
            <textarea className="input-field" rows={4} placeholder="Write your reply..." value={replyText} onChange={(e) => setReplyText(e.target.value)} />
            <div className="flex justify-end gap-2">
              <button onClick={() => setReplying(null)} className="btn-outline">Cancel</button>
              <button onClick={submitReply} className="btn-primary">Save Reply</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
