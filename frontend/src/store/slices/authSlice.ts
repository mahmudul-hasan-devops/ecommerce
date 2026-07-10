import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import toast from 'react-hot-toast'
import { authApi } from '@/services/auth.api'
import { STORAGE_KEYS } from '@/config'
import type { User, AuthTokens } from '@/types'

interface AuthState {
  user: User | null
  tokens: AuthTokens | null
  isAuthenticated: boolean
  loading: boolean
  error: string | null
}

// 1. Read from local storage synchronously before Redux even boots up
const storedUser = localStorage.getItem(STORAGE_KEYS.USER)
const storedAccess = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN)
const storedRefresh = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN)

// 2. Initialize state with the stored data so there is no split-second "logged out" flash
const initialState: AuthState = {
  user: storedUser ? JSON.parse(storedUser) : null,
  tokens: (storedAccess && storedRefresh) ? { access: storedAccess, refresh: storedRefresh } : null,
  isAuthenticated: !!(storedUser && storedAccess),
  loading: false,
  error: null,
}

export const login = createAsyncThunk('auth/login', async (data: { identifier: string; password: string }, { rejectWithValue }) => {
  try {
    const response = await authApi.login(data)
    return response.data.data
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Login failed')
  }
})

export const register = createAsyncThunk('auth/register', async (data: any, { rejectWithValue }) => {
  try {
    const response = await authApi.register(data)
    return response.data.data
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Registration failed')
  }
})

export const logout = createAsyncThunk('auth/logout', async (_, { getState }) => {
  const state = getState() as { auth: AuthState }
  const refresh = state.auth.tokens?.refresh
  if (refresh) {
    try { await authApi.logout(refresh) } catch { /* ignore */ }
  }
})

export const loadUserFromStorage = createAsyncThunk('auth/loadUser', async () => {
  const access = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN)
  const refresh = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN)
  const userStr = localStorage.getItem(STORAGE_KEYS.USER)
  if (!access || !refresh || !userStr) throw new Error('No stored session')
  return {
    user: JSON.parse(userStr) as User,
    tokens: { access, refresh } as AuthTokens,
  }
})

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError(state) {
      state.error = null
    },
    updateUser(state, action: PayloadAction<Partial<User>>) {
      if (state.user) {
        state.user = { ...state.user, ...action.payload }
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(state.user))
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (s) => { s.loading = true; s.error = null })
      .addCase(login.fulfilled, (s, a) => {
        s.loading = false
        s.user = a.payload.user
        s.tokens = a.payload.tokens
        s.isAuthenticated = true
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, a.payload.tokens.access)
        localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, a.payload.tokens.refresh)
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(a.payload.user))
        toast.success('Welcome back!')
      })
      .addCase(login.rejected, (s, a) => {
        s.loading = false
        s.error = a.payload as string
        toast.error(s.error || 'Login failed')
      })
      .addCase(register.pending, (s) => { s.loading = true; s.error = null })
      .addCase(register.fulfilled, (s, a) => {
        s.loading = false
        s.user = a.payload.user
        s.tokens = a.payload.tokens
        s.isAuthenticated = true
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, a.payload.tokens.access)
        localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, a.payload.tokens.refresh)
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(a.payload.user))
        toast.success('Registration successful!')
      })
      .addCase(register.rejected, (s, a) => {
        s.loading = false
        s.error = a.payload as string
        toast.error(s.error || 'Registration failed')
      })
      .addCase(logout.fulfilled, (s) => {
        s.user = null
        s.tokens = null
        s.isAuthenticated = false
        localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN)
        localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN)
        localStorage.removeItem(STORAGE_KEYS.USER)
        toast.success('Logged out')
      })
      .addCase(loadUserFromStorage.fulfilled, (s, a) => {
        s.user = a.payload.user
        s.tokens = a.payload.tokens
        s.isAuthenticated = true
      })
      .addCase(loadUserFromStorage.rejected, (s) => {
        s.isAuthenticated = false
      })
  },
})

export const { clearError, updateUser } = authSlice.actions
export default authSlice.reducer