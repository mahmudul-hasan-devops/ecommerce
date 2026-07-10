from decimal import Decimal
from .models import Coupon


def validate_coupon(code, user=None, subtotal=Decimal('0.00'), cart_items=None):
    try:
        coupon = Coupon.objects.get(code__iexact=code)
    except Coupon.DoesNotExist:
        return None, 'Invalid coupon code'

    valid, msg = coupon.is_valid()
    if not valid:
        return None, msg

    if not coupon.can_user_use(user):
        return None, 'You have already used this coupon'

    if subtotal < coupon.minimum_order:
        return None, f'Minimum order {coupon.minimum_order} required'

    # Product/category restriction check
    if coupon.applicable_products.exists() and cart_items is not None:
        allowed_ids = set(coupon.applicable_products.values_list('id', flat=True))
        if not any(item.product_id in allowed_ids for item in cart_items):
            return None, 'Coupon not applicable to items in cart'
    if coupon.applicable_categories.exists() and cart_items is not None:
        allowed_cats = set(coupon.applicable_categories.values_list('id', flat=True))
        cart_cats = set(item.product.category_id for item in cart_items)
        if not (allowed_cats & cart_cats):
            return None, 'Coupon not applicable to category'

    return coupon, 'Valid'
