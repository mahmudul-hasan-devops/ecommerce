from django.urls import path
from .views import (
    CartDetailView, AddToCartView, UpdateCartItemView,
    RemoveCartItemView, ClearCartView, MergeCartView,
)

urlpatterns = [
    path('', CartDetailView.as_view(), name='cart-detail'),
    path('add/', AddToCartView.as_view(), name='cart-add'),
    path('items/<int:item_id>/', UpdateCartItemView.as_view(), name='cart-item-update'),
    path('items/<int:item_id>/delete/', RemoveCartItemView.as_view(), name='cart-item-delete'),
    path('clear/', ClearCartView.as_view(), name='cart-clear'),
    path('merge/', MergeCartView.as_view(), name='cart-merge'),
]
