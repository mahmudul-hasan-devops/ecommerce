import apiClient from './apiClient'

export const checkoutApi = {
  initiate: (data: any) => apiClient.post('/checkout/initiate/', data),
  detail: (id: number) => apiClient.get(`/checkout/${id}/`),
  confirm: (id: number) => apiClient.post(`/checkout/${id}/confirm/`),
}

export const shippingApi = {
  methods: () => apiClient.get('/shipping/methods/'),
  zones: () => apiClient.get('/shipping/zones/'),
  calculate: (data: { method_id: number; order_value: number; total_weight: number }) =>
    apiClient.post('/shipping/calculate/', data),
}

export const couponApi = {
  validate: (code: string) => apiClient.post('/coupons/validate/', { code }),
}
