import apiClient from './apiClient'

export const authApi = {
  register: (data: { email: string; phone?: string; password: string; password_confirm: string; first_name?: string; last_name?: string }) =>
    apiClient.post('/auth/register/', data),
  login: (data: { identifier: string; password: string }) => apiClient.post('/auth/login/', data),
  logout: (refresh: string) => apiClient.post('/auth/logout/', { refresh }),
  me: () => apiClient.get('/users/me/'),
  changePassword: (data: { old_password: string; new_password: string; new_password_confirm: string }) =>
    apiClient.post('/auth/change-password/', data),
  forgotPassword: (email: string) => apiClient.post('/auth/forgot-password/', { email }),
  verifyOTP: (data: { identifier: string; code: string; purpose: string }) => apiClient.post('/auth/verify-otp/', data),
  resendOTP: (identifier: string, purpose: string) => apiClient.post('/auth/resend-otp/', { identifier, purpose }),
  resetPassword: (data: { token: string; new_password: string; new_password_confirm: string }) =>
    apiClient.post('/auth/reset-password/', data),
}
