from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny

from apps.common.response import success_response, error_response
from .models import Cart, CartItem
from .serializers import CartSerializer, AddToCartSerializer, UpdateCartItemSerializer
from .services import (
    get_or_create_cart_for_user, get_or_create_cart_for_session,
    add_item_to_cart, merge_guest_cart_into_user_cart,
)


def _get_active_cart(request):
    if request.user.is_authenticated:
        session_key = request.headers.get('X-Session-Key')
        if session_key:
            return merge_guest_cart_into_user_cart(session_key, request.user)
        return get_or_create_cart_for_user(request.user)
    session_key = request.headers.get('X-Session-Key') or request.session.session_key
    if not session_key:
        request.session.save()
        session_key = request.session.session_key
    return get_or_create_cart_for_session(session_key)


class CartDetailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        cart = _get_active_cart(request)
        serializer = CartSerializer(cart, context={'request': request})
        return Response({'success': True, 'data': serializer.data})


class AddToCartView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        cart = _get_active_cart(request)
        serializer = AddToCartSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        add_item_to_cart(
            cart=cart,
            product=serializer.validated_data['product'],
            variant=serializer.validated_data['variant'],
            quantity=serializer.validated_data['quantity'],
        )
        cart_serializer = CartSerializer(cart, context={'request': request})
        return Response({'success': True, 'message': 'Added to cart', 'data': cart_serializer.data}, status=status.HTTP_201_CREATED)


class UpdateCartItemView(APIView):
    permission_classes = [AllowAny]

    def patch(self, request, item_id):
        cart = _get_active_cart(request)
        try:
            item = cart.items.get(pk=item_id)
        except CartItem.DoesNotExist:
            return error_response('Item not found', status_code=404)

        serializer = UpdateCartItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        qty = serializer.validated_data['quantity']

        try:
            stock = item.variant.inventory.available_quantity if item.variant else item.product.inventory.available_quantity
        except Exception:
            stock = 0
        if qty > stock:
            return error_response(f'Only {stock} in stock.')

        item.quantity = qty
        item.save()
        cart_serializer = CartSerializer(cart, context={'request': request})
        return Response({'success': True, 'data': cart_serializer.data})


class RemoveCartItemView(APIView):
    permission_classes = [AllowAny]

    def delete(self, request, item_id):
        cart = _get_active_cart(request)
        try:
            item = cart.items.get(pk=item_id)
        except CartItem.DoesNotExist:
            return error_response('Item not found', status_code=404)
        item.delete()
        cart_serializer = CartSerializer(cart, context={'request': request})
        return Response({'success': True, 'message': 'Item removed', 'data': cart_serializer.data})


class ClearCartView(APIView):
    permission_classes = [AllowAny]

    def delete(self, request):
        cart = _get_active_cart(request)
        cart.items.all().delete()
        return success_response('Cart cleared')


class MergeCartView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        session_key = request.data.get('session_key') or request.headers.get('X-Session-Key')
        if not session_key:
            return error_response('session_key required')
        cart = merge_guest_cart_into_user_cart(session_key, request.user)
        serializer = CartSerializer(cart, context={'request': request})
        return Response({'success': True, 'data': serializer.data})
