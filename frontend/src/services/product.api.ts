import apiClient from './apiClient'

export const productApi = {
  list: (params?: Record<string, any>) => apiClient.get('/products/', { params }),
  detail: (slug: string) => apiClient.get(`/products/${slug}/`),
  featured: () => apiClient.get('/products/featured/'),
  newArrivals: () => apiClient.get('/products/new_arrivals/'),
  bestSellers: () => apiClient.get('/products/best_sellers/'),
  related: (slug: string) => apiClient.get(`/products/${slug}/related/`),
}

export const categoryApi = {
  list: () => apiClient.get('/categories/'),
  tree: () => apiClient.get('/categories/tree/'),
  featured: () => apiClient.get('/categories/featured/'),
  detail: (slug: string) => apiClient.get(`/categories/${slug}/`),
}

export const brandApi = {
  list: () => apiClient.get('/brands/'),
  featured: () => apiClient.get('/brands/featured/'),
  detail: (slug: string) => apiClient.get(`/brands/${slug}/`),
}
