import apiClient from './apiClient'

export const adminProductApi = {
  list: (params?: any) => apiClient.get('/products/', { params }),
  detail: (slug: string) => apiClient.get(`/products/${slug}/`),
  
  // এখানে headers আবার যুক্ত করে দেওয়া হয়েছে
  create: (data: FormData) => apiClient.post('/products/', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update: (slug: string, data: FormData) => apiClient.patch(`/products/${slug}/`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  
  delete: (slug: string) => apiClient.delete(`/products/${slug}/`),
  publish: (slug: string) => apiClient.post(`/products/${slug}/publish/`),
  archive: (slug: string) => apiClient.post(`/products/${slug}/archive/`),
  duplicate: (slug: string) => apiClient.post(`/products/${slug}/duplicate/`),
}

export const adminCategoryApi = {
  list: () => apiClient.get('/categories/'),
  
  // এখানেও headers যুক্ত করা হয়েছে
  create: (data: FormData) => apiClient.post('/categories/', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update: (slug: string, data: FormData) => apiClient.patch(`/categories/${slug}/`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  
  delete: (slug: string) => apiClient.delete(`/categories/${slug}/`),
}

export const adminBrandApi = {
  list: () => apiClient.get('/brands/'),
  create: (data: any) => apiClient.post('/brands/', data),
  update: (slug: string, data: any) => apiClient.patch(`/brands/${slug}/`, data),
  delete: (slug: string) => apiClient.delete(`/brands/${slug}/`),
}

export const adminInventoryApi = {
  list: (params?: Record<string, any>) => apiClient.get('/inventory/', { params }),
  detail: (id: number) => apiClient.get(`/inventory/${id}/`),
  adjust: (id: number, data: { quantity_change: number; reason: string; transaction_type: string }) =>
    apiClient.post(`/inventory/${id}/adjust/`, data),
  lowStock: () => apiClient.get('/inventory/low_stock/'),
  outOfStock: () => apiClient.get('/inventory/out_of_stock/'),
  logs: (params?: Record<string, any>) => apiClient.get('/inventory/logs/', { params }),
}

export const adminOrderApi = {
  list: (params?: Record<string, any>) => apiClient.get('/orders/admin/', { params }),
  detail: (id: number) => apiClient.get(`/orders/admin/${id}/`),
  updateStatus: (id: number, data: { status: string; remarks?: string }) =>
    apiClient.post(`/orders/admin/${id}/update_status/`, data),
  cancel: (id: number, reason: string) => apiClient.post(`/orders/admin/${id}/cancel/`, { reason }),
}

export const adminCustomerApi = {
  list: (params?: Record<string, any>) => apiClient.get('/customers/admin/', { params }),
  detail: (id: number) => apiClient.get(`/customers/admin/${id}/`),
}

export const adminUserApi = {
  list: (params?: Record<string, any>) => apiClient.get('/users/admin/', { params }),
  suspend: (id: number) => apiClient.post(`/users/admin/${id}/suspend/`),
  activate: (id: number) => apiClient.post(`/users/admin/${id}/activate/`),
  unlock: (id: number) => apiClient.post(`/users/admin/${id}/unlock/`),
}

export const adminCouponApi = {
  list: () => apiClient.get('/coupons/admin/'),
  create: (data: any) => apiClient.post('/coupons/admin/', data),
  update: (code: string, data: any) => apiClient.patch(`/coupons/admin/${code}/`, data),
  delete: (code: string) => apiClient.delete(`/coupons/admin/${code}/`),
}

export const adminReviewApi = {
  list: (params?: Record<string, any>) => apiClient.get('/reviews/admin/', { params }),
  approve: (id: number) => apiClient.post(`/reviews/admin/${id}/approve/`),
  reject: (id: number) => apiClient.post(`/reviews/admin/${id}/reject/`),
  reply: (id: number, reply: string) => apiClient.post(`/reviews/admin/${id}/reply/`, { reply }),
}

export const adminCmsApi = {
  pages: () => apiClient.get('/cms/pages/'),
  createPage: (data: any) => apiClient.post('/cms/pages/', data),
  updatePage: (slug: string, data: any) => apiClient.patch(`/cms/pages/${slug}/`, data),
  deletePage: (slug: string) => apiClient.delete(`/cms/pages/${slug}/`),
  banners: () => apiClient.get('/cms/banners/'),
  createBanner: (data: FormData) => apiClient.post('/cms/banners/', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateBanner: (id: number, data: any) => apiClient.patch(`/cms/banners/${id}/`, data),
  deleteBanner: (id: number) => apiClient.delete(`/cms/banners/${id}/`),
  blogPosts: () => apiClient.get('/cms/blog/'),
  createBlogPost: (data: any) => apiClient.post('/cms/blog/', data),
  updateBlogPost: (slug: string, data: any) => apiClient.patch(`/cms/blog/${slug}/`, data),
  deleteBlogPost: (slug: string) => apiClient.delete(`/cms/blog/${slug}/`),
}

export const adminAnalyticsApi = {
  dashboardKpis: () => apiClient.get('/analytics/dashboard/kpis/'),
  salesTrend: (days = 30) => apiClient.get('/analytics/sales-trend/', { params: { days } }),
  topProducts: (limit = 10) => apiClient.get('/analytics/top-products/', { params: { limit } }),
  topCustomers: (limit = 10) => apiClient.get('/analytics/top-customers/', { params: { limit } }),
  revenueByGateway: () => apiClient.get('/analytics/revenue-by-gateway/'),
}

export const adminReportApi = {
  createExport: (data: { report_type: string; format: string; filters?: any }) =>
    apiClient.post('/reports/exports/create/', data),
  listExports: () => apiClient.get('/reports/exports/'),
}


// ---- Add at the bottom of admin.api.ts ----

export const adminShippingApi = {
  zones: () => apiClient.get('/shipping/zones/'),
  createZone: (data: any) => apiClient.post('/shipping/zones/', data),
  updateZone: (id: number, data: any) => apiClient.patch(`/shipping/zones/${id}/`, data),
  deleteZone: (id: number) => apiClient.delete(`/shipping/zones/${id}/`),
  methods: () => apiClient.get('/shipping/methods/'),
  createMethod: (data: any) => apiClient.post('/shipping/methods/', data),
  updateMethod: (id: number, data: any) => apiClient.patch(`/shipping/methods/${id}/`, data),
  deleteMethod: (id: number) => apiClient.delete(`/shipping/methods/${id}/`),
}

export const adminPaymentApi = {
  list: (params?: Record<string, any>) => apiClient.get('/payments/admin/', { params }),
  detail: (id: number) => apiClient.get(`/payments/admin/${id}/`),
}

export const adminRefundApi = {
  list: () => apiClient.get('/payments/refunds/'),
  create: (data: any) => apiClient.post('/payments/refunds/', data),
  approve: (id: number) => apiClient.post(`/payments/refunds/${id}/approve/`),
  process: (id: number) => apiClient.post(`/payments/refunds/${id}/process/`),
}

export const adminReturnApi = {
  list: () => apiClient.get('/orders/returns/'),
  approve: (id: number, notes?: string) => apiClient.post(`/orders/returns/${id}/approve/`, { admin_notes: notes || '' }),
  reject: (id: number, notes?: string) => apiClient.post(`/orders/returns/${id}/reject/`, { admin_notes: notes || '' }),
}

export const adminSeoApi = {
  settings: () => apiClient.get('/seo/settings/'),
  createSettings: (data: any) => apiClient.post('/seo/settings/', data),
  updateSettings: (id: number, data: any) => apiClient.patch(`/seo/settings/${id}/`, data),
  redirects: () => apiClient.get('/seo/redirects/'),
  createRedirect: (data: any) => apiClient.post('/seo/redirects/', data),
  updateRedirect: (id: number, data: any) => apiClient.patch(`/seo/redirects/${id}/`, data),
  deleteRedirect: (id: number) => apiClient.delete(`/seo/redirects/${id}/`),
}

export const adminSettingsApi = {
  siteSettings: () => apiClient.get('/settings/admin/'),
  createSetting: (data: any) => apiClient.post('/settings/admin/', data),
  updateSetting: (id: number, data: any) => apiClient.patch(`/settings/admin/${id}/`, data),
  deleteSetting: (id: number) => apiClient.delete(`/settings/admin/${id}/`),
  companyInfo: () => apiClient.get('/settings/company/'),
  updateCompany: (data: any) => apiClient.patch('/settings/company/', data),
}

export const adminAuditApi = {
  logs: (params?: Record<string, any>) => apiClient.get('/users/audit-logs/', { params }),
}

export const adminHomepageApi = {
  sections: () => apiClient.get('/cms/homepage-sections/'),
  
  // এই দুটি লাইন যোগ করা হয়েছে Error ফিক্স করার জন্য
  create: (data: any) => apiClient.post('/cms/homepage-sections/', data),
  delete: (id: number) => apiClient.delete(`/cms/homepage-sections/${id}/`),
  
  update: (id: number, data: any) => apiClient.patch(`/cms/homepage-sections/${id}/`, data),
}

export const adminBannerApi = {
  list: () => apiClient.get('/cms/banners/'),
  create: (data: FormData) => apiClient.post('/cms/banners/', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id: number, data: any) => apiClient.patch(`/cms/banners/${id}/`, data),
  delete: (id: number) => apiClient.delete(`/cms/banners/${id}/`),
}

export const adminBlogApi = {
  list: () => apiClient.get('/cms/blog/'),
  create: (data: any) => apiClient.post('/cms/blog/', data),
  update: (slug: string, data: any) => apiClient.patch(`/cms/blog/${slug}/`, data),
  delete: (slug: string) => apiClient.delete(`/cms/blog/${slug}/`),
  categories: () => apiClient.get('/cms/blog-categories/'),
  createCategory: (data: any) => apiClient.post('/cms/blog-categories/', data),
}

export const adminNewsletterApi = {
  subscribers: () => apiClient.get('/notifications/newsletter/admin/'),
}
