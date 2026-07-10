from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    NotificationViewSet, NewsletterSubscribeView, NewsletterUnsubscribeView,
    NewsletterSubscriberAdminViewSet,
)

router = DefaultRouter()
router.register(r'newsletter/admin', NewsletterSubscriberAdminViewSet, basename='newsletter-admin')
router.register(r'', NotificationViewSet, basename='notification')

urlpatterns = [
    path('newsletter/subscribe/', NewsletterSubscribeView.as_view(), name='newsletter-subscribe'),
    path('newsletter/unsubscribe/', NewsletterUnsubscribeView.as_view(), name='newsletter-unsubscribe'),
    path('', include(router.urls)),
]
