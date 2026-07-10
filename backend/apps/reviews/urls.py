from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ReviewViewSet, ReviewAdminViewSet

router = DefaultRouter()
router.register(r'admin', ReviewAdminViewSet, basename='review-admin')
router.register(r'', ReviewViewSet, basename='review')

urlpatterns = router.urls
