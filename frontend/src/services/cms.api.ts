import apiClient from './apiClient'

export const cmsApi = {
  pages: () => apiClient.get('/cms/pages/'),
  page: (slug: string) => apiClient.get(`/cms/pages/${slug}/`),
  banners: (type?: string) => apiClient.get('/cms/banners/active/', { params: type ? { type } : {} }),
  blogPosts: (params?: Record<string, any>) => apiClient.get('/cms/blog/', { params }),
  blogPost: (slug: string) => apiClient.get(`/cms/blog/${slug}/`),
  homepageSections: () => apiClient.get('/cms/homepage-sections/'),
}

export const settingsApi = {
  public: () => apiClient.get('/settings/public/'),
  company: () => apiClient.get('/settings/company/'),
}
