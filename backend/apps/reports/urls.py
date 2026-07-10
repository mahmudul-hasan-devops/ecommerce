from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ExportJobViewSet, CreateExportView

router = DefaultRouter()
router.register(r'exports', ExportJobViewSet, basename='export-job')

urlpatterns = [
    path('exports/create/', CreateExportView.as_view(), name='export-create'),
    path('', include(router.urls)),
]
