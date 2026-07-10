import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { productApi } from '@/services/product.api'
import type { Product } from '@/types'

interface ProductState {
  list: Product[]
  featured: Product[]
  newArrivals: Product[]
  bestSellers: Product[]
  currentProduct: Product | null
  totalPages: number
  currentPage: number
  loading: boolean
}

const initialState: ProductState = {
  list: [],
  featured: [],
  newArrivals: [],
  bestSellers: [],
  currentProduct: null,
  totalPages: 0,
  currentPage: 1,
  loading: false,
}

export const fetchProducts = createAsyncThunk('products/list', async (params?: Record<string, any>) => {
  const response = await productApi.list(params)
  return response.data
})

export const fetchProductDetail = createAsyncThunk('products/detail', async (slug: string) => {
  const response = await productApi.detail(slug)
  return response.data
})

export const fetchFeatured = createAsyncThunk('products/featured', async () => {
  const response = await productApi.featured()
  return response.data.data
})

export const fetchNewArrivals = createAsyncThunk('products/newArrivals', async () => {
  const response = await productApi.newArrivals()
  return response.data.data
})

export const fetchBestSellers = createAsyncThunk('products/bestSellers', async () => {
  const response = await productApi.bestSellers()
  return response.data.data
})

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (s) => { s.loading = true })
      .addCase(fetchProducts.fulfilled, (s, a) => {
        s.loading = false
        s.list = a.payload.results || []
        s.totalPages = a.payload.total_pages || 0
        s.currentPage = a.payload.current_page || 1
      })
      .addCase(fetchProducts.rejected, (s) => { s.loading = false })
      .addCase(fetchProductDetail.fulfilled, (s, a) => { s.currentProduct = a.payload })
      .addCase(fetchFeatured.fulfilled, (s, a) => { s.featured = a.payload || [] })
      .addCase(fetchNewArrivals.fulfilled, (s, a) => { s.newArrivals = a.payload || [] })
      .addCase(fetchBestSellers.fulfilled, (s, a) => { s.bestSellers = a.payload || [] })
  },
})

export default productSlice.reducer
