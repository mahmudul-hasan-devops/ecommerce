import apiClient from './apiClient'

export const cartApi = {
  get: () => apiClient.get('/cart/'),
  add: (data: { product_id: number; variant_id?: number; quantity: number }) => apiClient.post('/cart/add/', data),
  update: (itemId: number, quantity: number) => apiClient.patch(`/cart/items/${itemId}/`, { quantity }),
  remove: (itemId: number) => apiClient.delete(`/cart/items/${itemId}/delete/`),
  clear: () => apiClient.delete('/cart/clear/'),
  merge: (sessionKey: string) => apiClient.post('/cart/merge/', { session_key: sessionKey }),
}

export const wishlistApi = {
  list: () => apiClient.get('/wishlist/'),
  add: (productId: number) => apiClient.post('/wishlist/', { product_id: productId }),
  remove: (id: number) => apiClient.delete(`/wishlist/${id}/`),
  moveToCart: (productId: number) => apiClient.post('/wishlist/move_to_cart/', { product_id: productId }),
  clear: () => apiClient.delete('/wishlist/clear/'),
}
