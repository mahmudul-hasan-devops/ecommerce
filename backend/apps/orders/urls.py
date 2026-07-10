from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import MyOrderViewSet, OrderAdminViewSet, ReturnRequestViewSet

router = DefaultRouter()
router.register(r'admin', OrderAdminViewSet, basename='order-admin')
router.register(r'returns', ReturnRequestViewSet, basename='return-request')
router.register(r'', MyOrderViewSet, basename='my-orders')

urlpatterns = router.urls
