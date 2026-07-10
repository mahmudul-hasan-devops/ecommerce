from rest_framework import viewsets, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated, AllowAny
import stripe
from django.conf import settings

from apps.common.permissions import IsAdminUser
from apps.common.response import success_response, error_response
from apps.orders.models import Order
from .models import Payment, Refund
from .serializers import (
    PaymentSerializer, InitiatePaymentSerializer, RefundSerializer,
)
from .services import initiate_payment, verify_and_complete_payment
from .gateways import get_gateway


class InitiatePaymentView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = InitiatePaymentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order_id = serializer.validated_data['order_id']
        try:
            order = Order.objects.get(pk=order_id, customer=request.user)
        except Order.DoesNotExist:
            return error_response('Order not found', status_code=404)

        if order.payment_status == 'paid':
            return error_response('Order already paid')

        payment, result = initiate_payment(order, request=request)
        return success_response('Payment initiated', data={
            'payment': PaymentSerializer(payment).data,
            'gateway_response': result,
        }, status_code=status.HTTP_201_CREATED)


class VerifyPaymentView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        payment_id = request.data.get('payment_id')
        try:
            payment = Payment.objects.get(pk=payment_id, order__customer=request.user)
        except Payment.DoesNotExist:
            return error_response('Payment not found', status_code=404)

        ok, msg = verify_and_complete_payment(payment, request.data)
        if not ok:
            return error_response(msg)
        return success_response('Payment verified', data=PaymentSerializer(payment).data)


class StripeWebhookView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        payload = request.body
        sig_header = request.META.get('HTTP_STRIPE_SIGNATURE', '')
        try:
            if settings.STRIPE_WEBHOOK_SECRET and sig_header:
                event = stripe.Webhook.construct_event(payload, sig_header, settings.STRIPE_WEBHOOK_SECRET)
            else:
                import json
                event = json.loads(payload)
        except Exception as e:
            return Response({'error': str(e)}, status=400)

        event_type = event.get('type') if isinstance(event, dict) else event['type']
        data = event.get('data', {}).get('object', {}) if isinstance(event, dict) else event['data']['object']

        if event_type == 'checkout.session.completed':
            session_id = data.get('id')
            payment = Payment.objects.filter(gateway_transaction_id=session_id).first()
            if payment:
                verify_and_complete_payment(payment, {'session_id': session_id})

        return Response({'received': True})


class SSLCommerzWebhookView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        data = request.data or request.POST.dict()
        tran_id = data.get('tran_id', '')
        # Format: {order_number}-{payment_id}
        try:
            _, payment_id = tran_id.rsplit('-', 1)
            payment = Payment.objects.get(pk=int(payment_id))
        except Exception:
            return Response({'error': 'Invalid transaction'}, status=400)

        verify_and_complete_payment(payment, data)
        return Response({'received': True})


class BkashWebhookView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        data = request.data
        payment_id = data.get('payment_db_id') or data.get('reference')
        try:
            payment = Payment.objects.get(pk=int(payment_id)) if payment_id and str(payment_id).isdigit() else None
        except Exception:
            payment = None
        if payment:
            verify_and_complete_payment(payment, data)
        return Response({'received': True})


class PaymentAdminViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Payment.objects.select_related('order').all()
    serializer_class = PaymentSerializer
    permission_classes = [IsAdminUser]


class RefundViewSet(viewsets.ModelViewSet):
    queryset = Refund.objects.all()
    serializer_class = RefundSerializer
    permission_classes = [IsAdminUser]

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        refund = self.get_object()
        refund.status = 'approved'
        refund.save(update_fields=['status'])
        return success_response('Refund approved')

    @action(detail=True, methods=['post'])
    def process(self, request, pk=None):
        from django.utils import timezone
        refund = self.get_object()
        if refund.payment:
            gateway = get_gateway(refund.payment.gateway)
            ok, msg = gateway.refund(refund.payment, refund.amount, reason=refund.reason)
            if ok:
                refund.status = 'processed'
                refund.gateway_refund_id = str(msg)
                refund.processed_at = timezone.now()
                refund.save()
                refund.order.payment_status = 'refunded'
                refund.order.order_status = 'refunded'
                refund.order.save(update_fields=['payment_status', 'order_status'])
                return success_response('Refund processed')
            return error_response(f'Refund failed: {msg}')
        return error_response('No payment linked to refund')
