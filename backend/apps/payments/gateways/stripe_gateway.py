import stripe
from django.conf import settings
from .base import BasePaymentGateway


class StripeGateway(BasePaymentGateway):
    name = 'stripe'

    def __init__(self):
        stripe.api_key = settings.STRIPE_SECRET_KEY

    def initiate(self, order, payment, request=None):
        try:
            session = stripe.checkout.Session.create(
                payment_method_types=['card'],
                line_items=[{
                    'price_data': {
                        'currency': 'usd',
                        'product_data': {'name': f'Order #{order.order_number}'},
                        'unit_amount': int(float(order.grand_total) * 100),
                    },
                    'quantity': 1,
                }],
                mode='payment',
                success_url=f"{settings.FRONTEND_URL}/orders/success?order={order.order_number}",
                cancel_url=f"{settings.FRONTEND_URL}/orders/failed?order={order.order_number}",
                metadata={'order_id': str(order.id), 'order_number': order.order_number},
            )
            payment.gateway_transaction_id = session.id
            payment.payment_url = session.url
            payment.status = 'processing'
            payment.gateway_response = {'session_id': session.id}
            payment.save()
            return {'success': True, 'payment_url': session.url, 'session_id': session.id}
        except Exception as e:
            payment.status = 'failed'
            payment.gateway_response = {'error': str(e)}
            payment.save()
            return {'success': False, 'error': str(e)}

    def verify(self, payload):
        session_id = payload.get('session_id') or payload.get('id')
        if not session_id:
            return False, 'No session id'
        try:
            session = stripe.checkout.Session.retrieve(session_id)
            if session.payment_status == 'paid':
                return True, session
            return False, f'Not paid: {session.payment_status}'
        except Exception as e:
            return False, str(e)

    def refund(self, payment, amount, reason=''):
        try:
            refund = stripe.Refund.create(
                payment_intent=payment.gateway_response.get('payment_intent'),
                amount=int(float(amount) * 100),
                reason='requested_by_customer',
            )
            return True, refund.id
        except Exception as e:
            return False, str(e)
