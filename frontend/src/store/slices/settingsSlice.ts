import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import apiClient from '@/services/apiClient'

export const fetchSettings = createAsyncThunk('settings/fetch', async () => {
  const response = await apiClient.get('/settings/public/')
  return response.data.data
})

const settingsSlice = createSlice({
  name: 'settings',
  initialState: { company: null as any },
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchSettings.fulfilled, (state, action) => {
      state.company = action.payload?.company || null
    })
  },
})

export default settingsSlice.reducer