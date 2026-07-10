class BasePaymentGateway:
    name = 'base'

    def initiate(self, order, payment, request=None):
        raise NotImplementedError

    def verify(self, payload):
        raise NotImplementedError

    def refund(self, payment, amount, reason=''):
        raise NotImplementedError
