import apiClient from './apiClient'

export const profileApi = {
  get: () => apiClient.get('/customers/profile/'),
  update: (data: any) => apiClient.patch('/customers/profile/', data),
  addresses: () => apiClient.get('/customers/addresses/'),
  addAddress: (data: any) => apiClient.post('/customers/addresses/', data),
  updateAddress: (id: number, data: any) => apiClient.patch(`/customers/addresses/${id}/`, data),
  deleteAddress: (id: number) => apiClient.delete(`/customers/addresses/${id}/`),
  setDefaultAddress: (id: number) => apiClient.post(`/customers/addresses/${id}/set_default/`),
}

export const notificationApi = {
  list: () => apiClient.get('/notifications/'),
  markRead: (id: number) => apiClient.post(`/notifications/${id}/mark_read/`),
  markAllRead: () => apiClient.post('/notifications/mark_all_read/'),
  unreadCount: () => apiClient.get('/notifications/unread_count/'),
}
