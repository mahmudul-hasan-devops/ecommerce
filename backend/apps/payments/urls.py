from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    InitiatePaymentView, VerifyPaymentView,
    StripeWebhookView, SSLCommerzWebhookView, BkashWebhookView,
    PaymentAdminViewSet, RefundViewSet,
)

router = DefaultRouter()
router.register(r'admin', PaymentAdminViewSet, basename='payment-admin')
router.register(r'refunds', RefundViewSet, basename='refund')

urlpatterns = [
    path('initiate/', InitiatePaymentView.as_view(), name='payment-initiate'),
    path('verify/', VerifyPaymentView.as_view(), name='payment-verify'),
    path('webhook/stripe/', StripeWebhookView.as_view(), name='webhook-stripe'),
    path('webhook/sslcommerz/', SSLCommerzWebhookView.as_view(), name='webhook-sslcommerz'),
    path('webhook/bkash/', BkashWebhookView.as_view(), name='webhook-bkash'),
    path('', include(router.urls)),
]
