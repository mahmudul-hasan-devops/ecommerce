from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import MyProfileView, MyAddressViewSet, CustomerAdminViewSet

router = DefaultRouter()
router.register(r'addresses', MyAddressViewSet, basename='my-addresses')
router.register(r'admin', CustomerAdminViewSet, basename='customer-admin')

urlpatterns = [
    path('profile/', MyProfileView.as_view(), name='my-profile'),
    path('', include(router.urls)),
]
