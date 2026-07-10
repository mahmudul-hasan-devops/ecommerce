import { Outlet } from 'react-router-dom'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import MobileBottomNav from '@/components/layout/MobileBottomNav'

export default function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      {/* The main content area. We add pb-16 (padding-bottom) on mobile so the content isn't hidden behind the bottom bar */}
      <main className="flex-1 pb-16 md:pb-0">
        <Outlet />
      </main>
      
      <Footer />
      
      {/* The Mobile Bottom Bar (only visible on mobile screens) */}
      <MobileBottomNav />
    </div>
  )
}