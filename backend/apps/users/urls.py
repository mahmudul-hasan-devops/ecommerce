from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import MeView, UserAdminViewSet, UserSessionListView, AuditLogListView

router = DefaultRouter()
router.register(r'admin', UserAdminViewSet, basename='users-admin')

urlpatterns = [
    path('me/', MeView.as_view(), name='user-me'),
    path('sessions/', UserSessionListView.as_view(), name='user-sessions'),
    path('audit-logs/', AuditLogListView.as_view(), name='audit-logs'),
    path('', include(router.urls)),
]
