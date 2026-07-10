import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import toast from 'react-hot-toast'
import { cartApi } from '@/services/cart.api'
import type { Cart } from '@/types'

interface CartState {
  cart: Cart | null
  loading: boolean
  error: string | null
}

const initialState: CartState = { cart: null, loading: false, error: null }

export const fetchCart = createAsyncThunk('cart/fetch', async (_, { rejectWithValue }) => {
  try {
    const response = await cartApi.get()
    return response.data.data
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Failed to load cart')
  }
})

export const addToCart = createAsyncThunk(
  'cart/add',
  async (data: { product_id: number; variant_id?: number; quantity: number }, { rejectWithValue }) => {
    try {
      const response = await cartApi.add(data)
      toast.success('Added to cart')
      return response.data.data
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to add to cart'
      toast.error(msg)
      return rejectWithValue(msg)
    }
  }
)

export const updateCartItem = createAsyncThunk(
  'cart/update',
  async ({ itemId, quantity }: { itemId: number; quantity: number }, { rejectWithValue }) => {
    try {
      const response = await cartApi.update(itemId, quantity)
      return response.data.data
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to update'
      toast.error(msg)
      return rejectWithValue(msg)
    }
  }
)

export const removeCartItem = createAsyncThunk('cart/remove', async (itemId: number, { rejectWithValue }) => {
  try {
    const response = await cartApi.remove(itemId)
    toast.success('Item removed')
    return response.data.data
  } catch (err: any) {
    const msg = err.response?.data?.message || 'Failed to remove'
    toast.error(msg)
    return rejectWithValue(msg)
  }
})

export const clearCart = createAsyncThunk('cart/clear', async () => {
  await cartApi.clear()
  return null
})

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (s) => { s.loading = true })
      .addCase(fetchCart.fulfilled, (s, a) => { s.loading = false; s.cart = a.payload })
      .addCase(fetchCart.rejected, (s) => { s.loading = false })
      .addCase(addToCart.fulfilled, (s, a) => { s.cart = a.payload })
      .addCase(updateCartItem.fulfilled, (s, a) => { s.cart = a.payload })
      .addCase(removeCartItem.fulfilled, (s, a) => { s.cart = a.payload })
      .addCase(clearCart.fulfilled, (s) => { s.cart = null })
  },
})

export default cartSlice.reducer
