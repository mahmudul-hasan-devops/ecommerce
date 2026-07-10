from django.urls import path
from .views import HealthCheckView, LiveView, ReadyView

urlpatterns = [
    path('', HealthCheckView.as_view(), name='health'),
    path('live/', LiveView.as_view(), name='live'),
    path('ready/', ReadyView.as_view(), name='ready'),
]
