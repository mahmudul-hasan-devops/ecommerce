from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ShippingZoneViewSet, ShippingMethodViewSet, CalculateShippingView

router = DefaultRouter()
router.register(r'zones', ShippingZoneViewSet, basename='shipping-zone')
router.register(r'methods', ShippingMethodViewSet, basename='shipping-method')

urlpatterns = [
    path('calculate/', CalculateShippingView.as_view(), name='shipping-calculate'),
    path('', include(router.urls)),
]
