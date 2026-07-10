from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from apps.common.response import success_response, error_response
from apps.products.models import Product
from .models import Wishlist
from .serializers import WishlistSerializer, AddToWishlistSerializer


class WishlistViewSet(viewsets.ModelViewSet):
    serializer_class = WishlistSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Wishlist.objects.filter(customer=self.request.user).select_related('product')

    def create(self, request, *args, **kwargs):
        serializer = AddToWishlistSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            product = Product.objects.get(pk=serializer.validated_data['product_id'], status='published')
        except Product.DoesNotExist:
            return error_response('Product not found', status_code=404)
        wishlist, created = Wishlist.objects.get_or_create(customer=request.user, product=product)
        return Response({
            'success': True,
            'message': 'Added to wishlist' if created else 'Already in wishlist',
            'data': WishlistSerializer(wishlist, context={'request': request}).data,
        }, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)

    @action(detail=False, methods=['post'])
    def move_to_cart(self, request):
        product_id = request.data.get('product_id')
        item = Wishlist.objects.filter(customer=request.user, product_id=product_id).first()
        if not item:
            return error_response('Not in wishlist', status_code=404)

        from apps.cart.services import get_or_create_cart_for_user, add_item_to_cart
        cart = get_or_create_cart_for_user(request.user)
        add_item_to_cart(cart, item.product, quantity=1)
        item.delete()
        return success_response('Moved to cart')

    @action(detail=False, methods=['delete'])
    def clear(self, request):
        Wishlist.objects.filter(customer=request.user).delete()
        return success_response('Wishlist cleared')
