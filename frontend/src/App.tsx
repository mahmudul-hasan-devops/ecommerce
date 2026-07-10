import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import AppRoutes from './routes'
import { loadUserFromStorage } from './store/slices/authSlice'
import { fetchCart } from './store/slices/cartSlice'
import { fetchSettings } from './store/slices/settingsSlice' // <--- 1. Import this
import type { AppDispatch } from './store'

function App() {
  const dispatch = useDispatch<AppDispatch>()

  useEffect(() => {
    dispatch(loadUserFromStorage())
    dispatch(fetchCart())
    dispatch(fetchSettings()) // <--- 2. Add this
  }, [dispatch])

  return <AppRoutes />
}

export default App