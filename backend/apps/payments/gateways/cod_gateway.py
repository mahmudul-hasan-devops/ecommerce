from .base import BasePaymentGateway


class CODGateway(BasePaymentGateway):
    name = 'cod'

    def initiate(self, order, payment, request=None):
        payment.status = 'pending'
        payment.payment_url = ''
        payment.save()
        return {'success': True, 'cod': True, 'message': 'Cash on Delivery selected'}

    def verify(self, payload):
        return True, {'cod': True}

    def refund(self, payment, amount, reason=''):
        return True, 'COD refund handled manually'
