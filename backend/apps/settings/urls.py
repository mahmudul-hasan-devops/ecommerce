from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import SiteSettingViewSet, PublicSettingsView, CompanyInfoView

router = DefaultRouter()
router.register(r'admin', SiteSettingViewSet, basename='settings-admin')

urlpatterns = [
    path('public/', PublicSettingsView.as_view(), name='public-settings'),
    path('company/', CompanyInfoView.as_view(), name='company-info'),
    path('', include(router.urls)),
]
