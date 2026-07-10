import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { categoryApi } from '@/services/product.api'
import type { Category } from '@/types'

interface CategoryState {
  list: Category[]
  tree: Category[]
  featured: Category[]
  loading: boolean
}

const initialState: CategoryState = { list: [], tree: [], featured: [], loading: false }

export const fetchCategories = createAsyncThunk('categories/list', async () => {
  const response = await categoryApi.list()
  return response.data.results || response.data
})

export const fetchCategoryTree = createAsyncThunk('categories/tree', async () => {
  const response = await categoryApi.tree()
  return response.data.data || []
})

export const fetchFeaturedCategories = createAsyncThunk('categories/featured', async () => {
  const response = await categoryApi.featured()
  return response.data.data || []
})

const categorySlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.fulfilled, (s, a) => { s.list = a.payload })
      .addCase(fetchCategoryTree.fulfilled, (s, a) => { s.tree = a.payload })
      .addCase(fetchFeaturedCategories.fulfilled, (s, a) => { s.featured = a.payload })
  },
})

export default categorySlice.reducer
