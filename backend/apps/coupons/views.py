from rest_framework import viewsets, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from decimal import Decimal

from apps.common.permissions import ReadOnlyOrAdmin, IsAdminUser
from apps.common.response import success_response, error_response
from apps.cart.views import _get_active_cart
from .models import Coupon, CouponUsage
from .serializers import CouponSerializer, ApplyCouponSerializer, CouponUsageSerializer
from .services import validate_coupon


class CouponViewSet(viewsets.ModelViewSet):
    queryset = Coupon.objects.all()
    serializer_class = CouponSerializer
    permission_classes = [ReadOnlyOrAdmin]
    lookup_field = 'code'


class ValidateCouponView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ApplyCouponSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        code = serializer.validated_data['code']

        cart = _get_active_cart(request)
        subtotal = Decimal(str(cart.subtotal))
        user = request.user if request.user.is_authenticated else None

        coupon, msg = validate_coupon(code, user=user, subtotal=subtotal, cart_items=list(cart.items.all()))
        if not coupon:
            return error_response(msg, status_code=status.HTTP_400_BAD_REQUEST)

        discount = coupon.calculate_discount(subtotal)
        return success_response('Coupon is valid', data={
            'code': coupon.code,
            'discount_type': coupon.discount_type,
            'discount_value': str(coupon.discount_value),
            'discount_amount': str(discount),
            'subtotal': str(subtotal),
            'new_total': str(subtotal - discount),
        })


class CouponUsageViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = CouponUsage.objects.select_related('coupon', 'user').all()
    serializer_class = CouponUsageSerializer
    permission_classes = [IsAdminUser]
