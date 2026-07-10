from django.urls import path
from .views import (
    DashboardKPIView, SalesTrendView, TopProductsView,
    TopCustomersView, RevenueByGatewayView,
)

urlpatterns = [
    path('dashboard/kpis/', DashboardKPIView.as_view(), name='dashboard-kpis'),
    path('sales-trend/', SalesTrendView.as_view(), name='sales-trend'),
    path('top-products/', TopProductsView.as_view(), name='top-products'),
    path('top-customers/', TopCustomersView.as_view(), name='top-customers'),
    path('revenue-by-gateway/', RevenueByGatewayView.as_view(), name='revenue-by-gateway'),
]
