export interface User {
  id: number
  email: string
  phone: string | null
  role: 'admin' | 'customer' | 'staff'
  is_email_verified: boolean
  is_phone_verified?: boolean
}

export interface AuthTokens {
  access: string
  refresh: string
}

export interface Category {
  id: number
  name: string
  slug: string
  image: string | null
  icon: string
  parent: number | null
  parent_name?: string
  children?: Category[]
  product_count?: number
  is_featured: boolean
}

export interface Brand {
  id: number
  name: string
  slug: string
  logo: string | null
  description: string
  is_featured: boolean
  product_count?: number
}

export interface ProductImage {
  id: number
  image: string
  alt_text: string
  is_primary: boolean
  sort_order: number
}

export interface ProductVariant {
  id: number
  variant_sku: string
  variant_name: string
  price_adjustment: string
  final_price: string
  image: string | null
  attributes: Record<string, any>
  is_active: boolean
  stock: number
}

export interface Product {
  id: number
  sku: string
  name: string
  slug: string
  category: Category
  brand?: Brand
  brand_name?: string
  price: string
  discount_price: string | null
  effective_price: string
  discount_percentage: number
  primary_image: string | null
  rating_avg: string
  rating_count: number
  in_stock: boolean
  stock_quantity?: number
  is_featured: boolean
  is_new_arrival: boolean
  is_best_seller: boolean
  status: string
  short_description?: string
  description?: string
  specifications?: Record<string, any>
  features?: string[]
  images?: ProductImage[]
  variants?: ProductVariant[]
  tags?: { id: number; name: string; slug: string }[]
}

export interface CartItem {
  id: number
  product: number
  product_name: string
  product_slug: string
  product_sku: string
  product_image: string | null
  variant: number | null
  variant_name?: string
  quantity: number
  unit_price: string
  discount_amount: string
  line_total: string
  available_stock: number
}

export interface Cart {
  id: number
  currency: string
  items: CartItem[]
  total_items: number
  subtotal: string
  total_discount: string
  grand_total: string
}

export interface Address {
  id?: number
  label?: string
  full_name: string
  phone: string
  country: string
  division?: string
  city: string
  area?: string
  postal_code?: string
  address_line: string
  landmark?: string
  is_default?: boolean
}

export interface ShippingMethod {
  id: number
  zone_name: string
  name: string
  description: string
  base_cost: string
  per_kg_cost: string
  free_shipping_threshold: string | null
  estimated_days_min: number
  estimated_days_max: number
}

export interface OrderItem {
  id: number
  product: number
  product_slug: string
  product_name: string
  product_sku: string
  variant_name: string
  quantity: number
  unit_price: string
  line_total: string
  product_image: string | null
}

export interface Order {
  id: number
  order_number: string
  customer_email?: string
  shipping_address: Record<string, any>
  billing_address: Record<string, any>
  subtotal: string
  discount: string
  tax: string
  shipping_cost: string
  grand_total: string
  coupon_code: string
  payment_method: string
  order_status: string
  payment_status: string
  tracking_number: string
  items: OrderItem[]
  invoice?: { id: number; invoice_number: string; pdf_file: string | null }
  status_history?: { id: number; status: string; remarks: string; created_at: string }[]
  created_at: string
}

export interface Notification {
  id: number
  title: string
  message: string
  notification_type: string
  priority: string
  is_read: boolean
  link: string
  created_at: string
}

export interface PaginatedResponse<T> {
  success: boolean
  count: number
  total_pages: number
  current_page: number
  page_size: number
  next: string | null
  previous: string | null
  results: T[]
}

export interface ApiResponse<T = any> {
  success: boolean
  message?: string
  data?: T
  errors?: Record<string, any>
}
