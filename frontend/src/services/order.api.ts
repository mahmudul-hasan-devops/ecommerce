import apiClient from './apiClient'

export const orderApi = {
  list: (params?: Record<string, any>) => apiClient.get('/orders/', { params }),
  detail: (id: number) => apiClient.get(`/orders/${id}/`),
  cancel: (id: number, reason: string) => apiClient.post(`/orders/${id}/cancel/`, { reason }),
  requestReturn: (id: number, data: { reason: string; description?: string }) =>
    apiClient.post(`/orders/${id}/request_return/`, data),
}

export const paymentApi = {
  initiate: (orderId: number) => apiClient.post('/payments/initiate/', { order_id: orderId }),
  verify: (data: Record<string, any>) => apiClient.post('/payments/verify/', data),
}
