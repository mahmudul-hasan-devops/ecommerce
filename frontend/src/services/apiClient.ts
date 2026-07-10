import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios'
import { API_URL, STORAGE_KEYS } from '@/config'

const apiClient: AxiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

// Generate/persist session key for guest cart
function getSessionKey(): string {
  let key = localStorage.getItem(STORAGE_KEYS.SESSION_KEY)
  if (!key) {
    key = `guest-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
    localStorage.setItem(STORAGE_KEYS.SESSION_KEY, key)
  }
  return key
}

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN)
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }
  config.headers.set('X-Session-Key', getSessionKey())
  return config
})

let isRefreshing = false
let refreshQueue: Array<(token: string | null) => void> = []

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean }

    if (error.response?.status === 401 && !originalRequest._retry && !originalRequest.url?.includes('/auth/')) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          refreshQueue.push((token) => {
            if (token) {
              originalRequest.headers.set('Authorization', `Bearer ${token}`)
              resolve(apiClient(originalRequest))
            } else {
              reject(error)
            }
          })
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN)
      if (!refreshToken) {
        isRefreshing = false
        refreshQueue.forEach((cb) => cb(null))
        refreshQueue = []
        return Promise.reject(error)
      }

      try {
        const { data } = await axios.post(`${API_URL}/auth/token/refresh/`, {
          refresh: refreshToken,
        })
        const newAccess = data.access
        const newRefresh = data.refresh || refreshToken
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, newAccess)
        localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, newRefresh)
        refreshQueue.forEach((cb) => cb(newAccess))
        refreshQueue = []
        isRefreshing = false
        originalRequest.headers.set('Authorization', `Bearer ${newAccess}`)
        return apiClient(originalRequest)
      } catch (refreshError) {
        isRefreshing = false
        refreshQueue.forEach((cb) => cb(null))
        refreshQueue = []
        localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN)
        localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN)
        localStorage.removeItem(STORAGE_KEYS.USER)
        window.location.href = '/login'
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)

export default apiClient
