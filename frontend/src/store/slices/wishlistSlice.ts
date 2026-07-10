import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import toast from 'react-hot-toast'
import { wishlistApi } from '@/services/cart.api'

interface WishlistState {
  items: any[]
  loading: boolean
}

const initialState: WishlistState = { items: [], loading: false }

export const fetchWishlist = createAsyncThunk('wishlist/fetch', async () => {
  const response = await wishlistApi.list()
  return response.data.results || response.data.data || []
})

export const addToWishlist = createAsyncThunk('wishlist/add', async (productId: number) => {
  const response = await wishlistApi.add(productId)
  toast.success('Added to wishlist')
  return response.data.data
})

export const removeFromWishlist = createAsyncThunk('wishlist/remove', async (id: number) => {
  await wishlistApi.remove(id)
  toast.success('Removed from wishlist')
  return id
})

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.pending, (s) => { s.loading = true })
      .addCase(fetchWishlist.fulfilled, (s, a) => { s.loading = false; s.items = a.payload })
      .addCase(fetchWishlist.rejected, (s) => { s.loading = false })
      .addCase(addToWishlist.fulfilled, (s, a) => { s.items.push(a.payload) })
      .addCase(removeFromWishlist.fulfilled, (s, a) => {
        s.items = s.items.filter((i) => i.id !== a.payload)
      })
  },
})

export default wishlistSlice.reducer
