from rest_framework.routers import DefaultRouter
from .views import InventoryViewSet, VariantInventoryViewSet, InventoryLogViewSet

router = DefaultRouter()
router.register(r'variants', VariantInventoryViewSet, basename='variant-inventory')
router.register(r'logs', InventoryLogViewSet, basename='inventory-log')
router.register(r'', InventoryViewSet, basename='inventory')

urlpatterns = router.urls
