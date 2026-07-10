from django.urls import path
from .views import InitiateCheckoutView, CheckoutSessionDetailView, ConfirmCheckoutView

urlpatterns = [
    path('initiate/', InitiateCheckoutView.as_view(), name='checkout-initiate'),
    path('<int:pk>/', CheckoutSessionDetailView.as_view(), name='checkout-detail'),
    path('<int:pk>/confirm/', ConfirmCheckoutView.as_view(), name='checkout-confirm'),
]
