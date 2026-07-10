from rest_framework.routers import DefaultRouter
from .views import (
    PageViewSet, BannerViewSet, BlogPostViewSet,
    BlogCategoryViewSet, HomepageSectionViewSet,
)

router = DefaultRouter()
router.register(r'pages', PageViewSet, basename='cms-page')
router.register(r'banners', BannerViewSet, basename='cms-banner')
router.register(r'blog-categories', BlogCategoryViewSet, basename='blog-category')
router.register(r'blog', BlogPostViewSet, basename='blog-post')
router.register(r'homepage-sections', HomepageSectionViewSet, basename='homepage-sections')


urlpatterns = router.urls
