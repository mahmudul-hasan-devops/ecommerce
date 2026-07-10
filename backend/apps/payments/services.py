from django.utils import timezone
from django.db import transaction
from .models import Payment, PaymentTransaction
from .gateways import get_gateway
from apps.orders.services import mark_order_paid


@transaction.atomic
def initiate_payment(order, request=None):
    gateway_name = order.payment_method
    gateway = get_gateway(gateway_name)

    payment = Payment.objects.create(
        order=order,
        gateway=gateway_name,
        amount=order.grand_total,
        currency='BDT' if gateway_name in ('sslcommerz', 'bkash', 'nagad', 'rocket', 'cod') else 'USD',
        status='pending',
        ip_address=request.META.get('REMOTE_ADDR') if request else None,
        user_agent=request.META.get('HTTP_USER_AGENT', '') if request else '',
    )

    result = gateway.initiate(order, payment, request=request)
    PaymentTransaction.objects.create(
        payment=payment,
        event_type='initiate',
        response_data=result,
        status=payment.status,
    )

    if gateway_name == 'cod':
        payment.status = 'pending'
        payment.save()

    return payment, result


@transaction.atomic
def verify_and_complete_payment(payment, payload):
    gateway = get_gateway(payment.gateway)
    ok, data = gateway.verify(payload)

    PaymentTransaction.objects.create(
        payment=payment,
        event_type='verify',
        request_data=payload if isinstance(payload, dict) else {},
        response_data=data if isinstance(data, dict) else {'raw': str(data)},
        status='success' if ok else 'failed',
    )

    if not ok:
        payment.status = 'failed'
        payment.gateway_response = data if isinstance(data, dict) else {'error': str(data)}
        payment.save()
        return False, 'Verification failed'

    payment.status = 'paid'
    payment.paid_at = timezone.now()
    if isinstance(data, dict):
        payment.transaction_id = str(data.get('tran_id') or data.get('id') or payment.transaction_id)
        payment.gateway_response = data
    payment.save()

    mark_order_paid(payment.order, transaction_id=payment.transaction_id)
    return True, 'Payment verified'
