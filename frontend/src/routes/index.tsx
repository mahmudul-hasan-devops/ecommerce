import { Routes, Route } from 'react-router-dom'
import PublicLayout from '@/layouts/PublicLayout'
import AuthLayout from '@/layouts/AuthLayout'
import CustomerDashboardLayout from '@/layouts/CustomerDashboardLayout'
import AdminLayout from '@/layouts/AdminLayout'
import ProtectedRoute from './ProtectedRoute'
import AdminRoute from './AdminRoute'

// Public Pages
import HomePage from '@/pages/Home'
import ProductListPage from '@/pages/ProductList'
import ProductDetailPage from '@/pages/ProductDetail'
import CategoryPage from '@/pages/Category'
import CartPage from '@/pages/Cart'
import WishlistPage from '@/pages/Wishlist'
import CheckoutPage from '@/pages/Checkout'
import PaymentSuccessPage from '@/pages/PaymentSuccess'
import PaymentFailedPage from '@/pages/PaymentFailed'
import SearchPage from '@/pages/Search'
import NotFoundPage from '@/pages/NotFound'

// Auth Pages
import LoginPage from '@/pages/auth/Login'
import RegisterPage from '@/pages/auth/Register'
import ForgotPasswordPage from '@/pages/auth/ForgotPassword'
import ResetPasswordPage from '@/pages/auth/ResetPassword'
import VerifyOTPPage from '@/pages/auth/VerifyOTP'

// Customer Dashboard Pages
import DashboardHomePage from '@/pages/dashboard/DashboardHome'
import ProfilePage from '@/pages/dashboard/Profile'
import AddressesPage from '@/pages/dashboard/Addresses'
import OrdersPage from '@/pages/dashboard/Orders'
import OrderDetailPage from '@/pages/dashboard/OrderDetail'
import NotificationsPage from '@/pages/dashboard/Notifications'
import ChangePasswordPage from '@/pages/dashboard/ChangePassword'

// Admin Pages
import AdminDashboard from '@/pages/admin/AdminDashboard'
import AdminAnalytics from '@/pages/admin/AdminAnalytics'
import AdminProducts from '@/pages/admin/AdminProducts'
import AdminCategories from '@/pages/admin/AdminCategories'
import AdminBrands from '@/pages/admin/AdminBrands'
import AdminInventory from '@/pages/admin/AdminInventory'
import AdminOrders from '@/pages/admin/AdminOrders'
import AdminPayments from '@/pages/admin/AdminPayments'
import AdminRefunds from '@/pages/admin/AdminRefunds'
import AdminReturns from '@/pages/admin/AdminReturns'
import AdminCoupons from '@/pages/admin/AdminCoupons'
import AdminReviews from '@/pages/admin/AdminReviews'
import AdminNewsletter from '@/pages/admin/AdminNewsletter'
import AdminCustomers from '@/pages/admin/AdminCustomers'
import AdminUsers from '@/pages/admin/AdminUsers'
import AdminCMS from '@/pages/admin/AdminCMS'
import AdminBlog from '@/pages/admin/AdminBlog'
import AdminBanners from '@/pages/admin/AdminBanners'
import AdminHomepage from '@/pages/admin/AdminHomepage'
import AdminShipping from '@/pages/admin/AdminShipping'
import AdminSEO from '@/pages/admin/AdminSEO'
import AdminSettings from '@/pages/admin/AdminSettings'
import AdminReports from '@/pages/admin/AdminReports'
import AdminAuditLogs from '@/pages/admin/AdminAuditLogs'

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="products" element={<ProductListPage />} />
        <Route path="products/:slug" element={<ProductDetailPage />} />
        <Route path="categories/:slug" element={<CategoryPage />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route
          path="wishlist"
          element={
            <ProtectedRoute>
              <WishlistPage />
            </ProtectedRoute>
          }
        />
        
        {/* 🔴 Guest Checkout চালু করার জন্য ProtectedRoute মুছে ফেলা হয়েছে */}
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="payment/success" element={<PaymentSuccessPage />} />
        <Route path="payment/failed" element={<PaymentFailedPage />} />
      </Route>

      {/* Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="reset-password" element={<ResetPasswordPage />} />
        <Route path="verify-otp" element={<VerifyOTPPage />} />
      </Route>

      {/* Customer Dashboard Routes */}
      <Route
        path="dashboard"
        element={
          <ProtectedRoute>
            <CustomerDashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardHomePage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="addresses" element={<AddressesPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="orders/:id" element={<OrderDetailPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="change-password" element={<ChangePasswordPage />} />
      </Route>

      {/* Admin Routes */}
      <Route
        path="admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        {/* Overview */}
        <Route index element={<AdminDashboard />} />
        <Route path="analytics" element={<AdminAnalytics />} />

        {/* Catalog */}
        <Route path="products" element={<AdminProducts />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="brands" element={<AdminBrands />} />
        <Route path="inventory" element={<AdminInventory />} />

        {/* Sales */}
        <Route path="orders" element={<AdminOrders />} />
        <Route path="payments" element={<AdminPayments />} />
        <Route path="refunds" element={<AdminRefunds />} />
        <Route path="returns" element={<AdminReturns />} />

        {/* Marketing */}
        <Route path="coupons" element={<AdminCoupons />} />
        <Route path="reviews" element={<AdminReviews />} />
        <Route path="newsletter" element={<AdminNewsletter />} />

        {/* Customers */}
        <Route path="customers" element={<AdminCustomers />} />
        <Route path="users" element={<AdminUsers />} />

        {/* Content */}
        <Route path="cms" element={<AdminCMS />} />
        <Route path="blog" element={<AdminBlog />} />
        <Route path="banners" element={<AdminBanners />} />
        <Route path="homepage" element={<AdminHomepage />} />

        {/* Config */}
        <Route path="shipping" element={<AdminShipping />} />
        <Route path="seo" element={<AdminSEO />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="audit-logs" element={<AdminAuditLogs />} />
      </Route>

      {/* 404 Fallback */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
