import { useEffect, useState } from 'react'
import { adminReportApi } from '@/services/admin.api'
import DataTable from '@/components/admin/DataTable'
import { formatDateTime } from '@/utils/format'
import { FiDownload, FiRefreshCw } from 'react-icons/fi'
import toast from 'react-hot-toast'

export default function AdminReports() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [reportType, setReportType] = useState('orders')
  const [format, setFormat] = useState('csv')

  const load = () => {
    setLoading(true)
    adminReportApi.listExports().then((r) => setItems(r.data.results || [])).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const create = async () => {
    try {
      await adminReportApi.createExport({ report_type: reportType, format })
      toast.success('Export queued. It will be ready shortly.')
      setTimeout(load, 2000)
    } catch {
      toast.error('Failed to queue')
    }
  }

  const columns = [
    { key: 'report_type', label: 'Report Type', render: (r: any) => <span className="capitalize">{r.report_type}</span> },
    { key: 'format', label: 'Format', render: (r: any) => r.format.toUpperCase() },
    {
      key: 'status', label: 'Status', render: (r: any) => (
        <span className={`text-xs px-2 py-1 rounded ${
          r.status === 'completed' ? 'bg-green-100 text-green-800' :
          r.status === 'processing' ? 'bg-blue-100 text-blue-800' :
          r.status === 'failed' ? 'bg-red-100 text-red-800' :
          'bg-yellow-100 text-yellow-800'
        }`}>{r.status}</span>
      ),
    },
    { key: 'created_at', label: 'Created', render: (r: any) => formatDateTime(r.created_at) },
    { key: 'completed_at', label: 'Completed', render: (r: any) => r.completed_at ? formatDateTime(r.completed_at) : '-' },
    {
      key: 'actions', label: 'Actions', render: (r: any) => (
        r.file ? <a href={r.file} target="_blank" rel="noopener noreferrer" className="text-blue-600 flex items-center gap-1"><FiDownload /> Download</a> : '-'
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Reports & Exports</h1>

      <div className="bg-white p-6 rounded-lg shadow-sm">
        <h2 className="font-semibold mb-3">Generate New Report</h2>
        <div className="flex gap-3 flex-wrap items-end">
          <div>
            <label className="label">Report Type</label>
            <select value={reportType} onChange={(e) => setReportType(e.target.value)} className="input-field">
              <option value="orders">Orders</option>
              <option value="products">Products</option>
              <option value="customers">Customers</option>
              <option value="sales">Sales</option>
            </select>
          </div>
          <div>
            <label className="label">Format</label>
            <select value={format} onChange={(e) => setFormat(e.target.value)} className="input-field">
              <option value="csv">CSV</option>
              <option value="xlsx">Excel</option>
              <option value="pdf">PDF</option>
            </select>
          </div>
          <button onClick={create} className="btn-primary">Generate Export</button>
          <button onClick={load} className="btn-outline flex items-center gap-2"><FiRefreshCw /> Refresh</button>
        </div>
      </div>

      <DataTable columns={columns} data={items} loading={loading} />
    </div>
  )
}
