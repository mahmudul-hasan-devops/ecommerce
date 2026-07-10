import axios from 'axios'

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'

// 1. Public API (No authentication required - used for Homepage, Products, etc.)
export const publicApi = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 2. Authenticated API (Used for Admin, Dashboard, Checkout, etc.)
export const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Automatically attach the token to authenticated requests
apiClient.interceptors.request.use((config) => {
  // Check where your app saves the token (usually 'token' or 'access_token')
  const token = localStorage.getItem('token') || localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
}, (error) => {
  return Promise.reject(error)
})

export default apiClient