from rest_framework.routers import DefaultRouter
from .views import (
    ProductViewSet, ProductImageViewSet, ProductVariantViewSet,
    ProductTagViewSet, ProductAttributeViewSet,
)

router = DefaultRouter()
router.register(r'images', ProductImageViewSet, basename='product-image')
router.register(r'variants', ProductVariantViewSet, basename='product-variant')
router.register(r'tags', ProductTagViewSet, basename='product-tag')
router.register(r'attributes', ProductAttributeViewSet, basename='product-attribute')
router.register(r'', ProductViewSet, basename='product')

urlpatterns = router.urls
