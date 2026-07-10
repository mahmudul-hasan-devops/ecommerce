from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework import status
from decimal import Decimal

from apps.common.response import success_response, error_response
from .models import CheckoutSession
from .serializers import InitiateCheckoutSerializer, CheckoutSummarySerializer
from .services import initiate_checkout

class InitiateCheckoutView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        # 🔴 Force tax to be 0 from the backend side
        data = request.data.copy()
        data['tax_amount'] = 0
        data['tax_rate'] = 0

        serializer = InitiateCheckoutSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        try:
            checkout = initiate_checkout(request, serializer.validated_data)
            # Ensure DB checkout session also has 0 tax
            checkout.tax_amount = Decimal('0.00')
            checkout.save()
        except ValueError as e:
            return error_response(str(e))
        return success_response('Checkout initiated', data=CheckoutSummarySerializer(checkout).data, status_code=status.HTTP_201_CREATED)

class CheckoutSessionDetailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, pk):
        if request.user.is_authenticated:
            checkout = CheckoutSession.objects.filter(pk=pk, user=request.user).first()
        else:
            session_key = request.headers.get('X-Session-Key')
            checkout = CheckoutSession.objects.filter(pk=pk, session_key=session_key).first()

        if not checkout:
            return error_response('Checkout session not found', status_code=404)
        return success_response('Checkout details', data=CheckoutSummarySerializer(checkout).data)

class ConfirmCheckoutView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, pk):
        if request.user.is_authenticated:
            checkout = CheckoutSession.objects.filter(pk=pk, user=request.user, status='active').first()
        else:
            session_key = request.headers.get('X-Session-Key')
            checkout = CheckoutSession.objects.filter(pk=pk, session_key=session_key, status='active').first()

        if not checkout:
            return error_response('Checkout session not found or not active', status_code=404)

        from apps.orders.services import create_order_from_checkout
        try:
            user = request.user if request.user.is_authenticated else None
            
            # Create the order
            order = create_order_from_checkout(checkout, user)
            
            # 🔴 Force order tax to 0 and recalculate Grand Total
            order.tax = Decimal('0.00')
            order.grand_total = (order.subtotal - order.discount) + order.shipping_cost
            order.save(update_fields=['tax', 'grand_total'])

        except Exception as e:
            return error_response(str(e))

        checkout.status = 'completed'
        checkout.save(update_fields=['status'])

        from apps.orders.serializers import OrderSerializer
        return success_response('Order created', data=OrderSerializer(order, context={'request': request}).data, status_code=status.HTTP_201_CREATED)