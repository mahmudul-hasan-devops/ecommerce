from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)

    if response is not None:
        errors = response.data if isinstance(response.data, dict) else {'detail': response.data}
        message = 'An error occurred'

        if isinstance(errors, dict):
            if 'detail' in errors:
                message = str(errors['detail'])
            else:
                first_key = next(iter(errors), None)
                if first_key:
                    first_val = errors[first_key]
                    if isinstance(first_val, list) and first_val:
                        message = f"{first_key}: {first_val[0]}"

        return Response({
            'success': False,
            'message': message,
            'errors': errors,
            'status_code': response.status_code,
        }, status=response.status_code)

    return Response({
        'success': False,
        'message': 'Internal server error',
        'errors': {'detail': str(exc)},
        'status_code': 500,
    }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class BusinessRuleViolation(Exception):
    def __init__(self, message, code='business_rule_violation'):
        self.message = message
        self.code = code
        super().__init__(message)


class InsufficientStockError(BusinessRuleViolation):
    def __init__(self, message='Insufficient stock'):
        super().__init__(message, code='insufficient_stock')


class InvalidCouponError(BusinessRuleViolation):
    def __init__(self, message='Invalid coupon'):
        super().__init__(message, code='invalid_coupon')


class PaymentVerificationError(BusinessRuleViolation):
    def __init__(self, message='Payment verification failed'):
        super().__init__(message, code='payment_verification_failed')
