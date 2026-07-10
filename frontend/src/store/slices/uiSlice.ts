import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface UIState {
  sidebarOpen: boolean
  mobileMenuOpen: boolean
  searchOpen: boolean
  theme: 'light' | 'dark'
}

const initialState: UIState = {
  sidebarOpen: false,
  mobileMenuOpen: false,
  searchOpen: false,
  theme: (localStorage.getItem('theme') as 'light' | 'dark') || 'light',
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar(s) { s.sidebarOpen = !s.sidebarOpen },
    toggleMobileMenu(s) { s.mobileMenuOpen = !s.mobileMenuOpen },
    closeMobileMenu(s) { s.mobileMenuOpen = false },
    toggleSearch(s) { s.searchOpen = !s.searchOpen },
    setTheme(s, a: PayloadAction<'light' | 'dark'>) {
      s.theme = a.payload
      localStorage.setItem('theme', a.payload)
      document.documentElement.classList.toggle('dark', a.payload === 'dark')
    },
  },
})

export const { toggleSidebar, toggleMobileMenu, closeMobileMenu, toggleSearch, setTheme } = uiSlice.actions
export default uiSlice.reducer
