from django.conf import settings
from .base import BasePaymentGateway


class BkashGateway(BasePaymentGateway):
    """
    Simplified bKash integration placeholder.
    In production, integrate the official Checkout API (grant token → create → execute).
    """
    name = 'bkash'

    def initiate(self, order, payment, request=None):
        # Return a mock hosted checkout URL for now (replace with real API call).
        payment.status = 'processing'
        payment.payment_url = f"{settings.FRONTEND_URL}/payment/bkash/{payment.id}"
        payment.gateway_response = {'mock': True, 'reference': f'bk-{payment.id}'}
        payment.save()
        return {'success': True, 'payment_url': payment.payment_url}

    def verify(self, payload):
        payment_id = payload.get('paymentID') or payload.get('payment_id')
        if not payment_id:
            return False, 'No payment_id'
        # Real integration would call bKash execute API. Here we accept it as verified for demo.
        return True, {'paymentID': payment_id, 'transactionStatus': 'Completed'}

    def refund(self, payment, amount, reason=''):
        return False, 'bKash refund requires merchant panel action'
