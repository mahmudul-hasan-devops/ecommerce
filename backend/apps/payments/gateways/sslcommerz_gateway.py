import requests
from django.conf import settings
from decouple import config
from .base import BasePaymentGateway


class SSLCommerzGateway(BasePaymentGateway):
    name = 'sslcommerz'

    def __init__(self):
        self.store_id = config('SSLCOMMERZ_STORE_ID', default='testbox')
        self.store_password = config('SSLCOMMERZ_STORE_PASSWORD', default='qwerty')
        self.is_sandbox = config('SSLCOMMERZ_IS_SANDBOX', default=True, cast=bool)
        self.base_url = (
            'https://sandbox.sslcommerz.com' if self.is_sandbox
            else 'https://securepay.sslcommerz.com'
        )

    def initiate(self, order, payment, request=None):
        data = {
            'store_id': self.store_id,
            'store_passwd': self.store_password,
            'total_amount': str(order.grand_total),
            'currency': 'BDT',
            'tran_id': f'{order.order_number}-{payment.id}',
            'success_url': f'{settings.FRONTEND_URL}/payment/success',
            'fail_url': f'{settings.FRONTEND_URL}/payment/failed',
            'cancel_url': f'{settings.FRONTEND_URL}/payment/cancelled',
            'ipn_url': f'{settings.FRONTEND_URL.replace("5173", "8000")}/api/v1/payments/webhook/sslcommerz/',
            'cus_name': order.shipping_address.get('full_name', 'Customer'),
            'cus_email': order.customer.email,
            'cus_phone': order.shipping_address.get('phone', ''),
            'cus_add1': order.shipping_address.get('address_line', ''),
            'cus_city': order.shipping_address.get('city', ''),
            'cus_country': order.shipping_address.get('country', 'Bangladesh'),
            'ship_name': order.shipping_address.get('full_name', ''),
            'ship_add1': order.shipping_address.get('address_line', ''),
            'ship_city': order.shipping_address.get('city', ''),
            'ship_country': order.shipping_address.get('country', 'Bangladesh'),
            'shipping_method': 'YES',
            'product_name': f'Order {order.order_number}',
            'product_category': 'General',
            'product_profile': 'general',
            'num_of_item': order.items.count(),
        }
        try:
            resp = requests.post(f'{self.base_url}/gwprocess/v4/api.php', data=data, timeout=30)
            result = resp.json()
            if result.get('status') == 'SUCCESS':
                payment.gateway_transaction_id = result.get('sessionkey', '')
                payment.payment_url = result.get('GatewayPageURL', '')
                payment.status = 'processing'
                payment.gateway_response = result
                payment.save()
                return {'success': True, 'payment_url': result.get('GatewayPageURL')}
            payment.status = 'failed'
            payment.gateway_response = result
            payment.save()
            return {'success': False, 'error': result.get('failedreason', 'Payment initiation failed')}
        except Exception as e:
            payment.status = 'failed'
            payment.save()
            return {'success': False, 'error': str(e)}

    def verify(self, payload):
        val_id = payload.get('val_id')
        if not val_id:
            return False, 'No val_id'
        params = {
            'val_id': val_id,
            'store_id': self.store_id,
            'store_passwd': self.store_password,
        }
        try:
            resp = requests.get(f'{self.base_url}/validator/api/validationserverAPI.php', params=params, timeout=30)
            result = resp.json()
            if result.get('status') in ('VALID', 'VALIDATED'):
                return True, result
            return False, result
        except Exception as e:
            return False, str(e)

    def refund(self, payment, amount, reason=''):
        return False, 'SSLCommerz refund requires merchant panel action'
