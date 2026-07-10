from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import SEOSettingViewSet, RedirectViewSet, SitemapView, RobotsView

router = DefaultRouter()
router.register(r'settings', SEOSettingViewSet, basename='seo-settings')
router.register(r'redirects', RedirectViewSet, basename='seo-redirects')

urlpatterns = [
    path('sitemap.xml', SitemapView.as_view(), name='sitemap'),
    path('robots.txt', RobotsView.as_view(), name='robots'),
    path('', include(router.urls)),
]
