from decimal import Decimal
from django.db import transaction
from apps.cart.views import _get_active_cart
from apps.shipping.models import ShippingMethod
from apps.coupons.services import validate_coupon
from .models import CheckoutSession

TAX_RATE = Decimal('0.05')  # 5% default tax; adjust per business

@transaction.atomic
def initiate_checkout(request, data):
    cart = _get_active_cart(request)
    if not cart.items.exists():
        raise ValueError('Cart is empty')

    subtotal = Decimal(str(cart.subtotal))
    discount = Decimal('0.00')
    coupon_obj = None

    if data.get('coupon_code'):
        user = request.user if request.user.is_authenticated else None
        coupon_obj, msg = validate_coupon(
            data['coupon_code'], user=user,
            subtotal=subtotal, cart_items=list(cart.items.all())
        )
        if not coupon_obj:
            raise ValueError(f"Coupon: {msg}")
        if coupon_obj.discount_type != 'free_shipping':
            discount = coupon_obj.calculate_discount(subtotal)

    # Shipping
    try:
        method = ShippingMethod.objects.get(pk=data['shipping_method_id'], is_active=True)
    except ShippingMethod.DoesNotExist:
        raise ValueError('Invalid shipping method')

    total_weight = Decimal('0.00')
    for item in cart.items.all():
        w = item.product.weight or Decimal('0.00')
        total_weight += w * item.quantity

    shipping_cost = method.calculate_cost(subtotal - discount, total_weight)
    if coupon_obj and coupon_obj.discount_type == 'free_shipping':
        shipping_cost = Decimal('0.00')

    taxable_amount = subtotal - discount
    tax = (taxable_amount * TAX_RATE).quantize(Decimal('0.01'))
    grand_total = (taxable_amount + tax + shipping_cost).quantize(Decimal('0.01'))

    # ---> FIX IS HERE: Safely grab the guest session key from the frontend headers <---
    session_key = request.headers.get('X-Session-Key')
    if not session_key and hasattr(request, 'session'):
        session_key = request.session.session_key or ''

    checkout = CheckoutSession.objects.create(
        user=request.user if request.user.is_authenticated else None,
        session_key=session_key, # Uses the fixed key
        cart=cart,
        shipping_address=data['shipping_address'],
        billing_address=data.get('billing_address') or data['shipping_address'],
        shipping_method=method,
        payment_method=data['payment_method'],
        coupon_code=data.get('coupon_code', ''),
        subtotal=subtotal,
        discount=discount,
        tax=tax,
        shipping_cost=shipping_cost,
        grand_total=grand_total,
        notes=data.get('notes', ''),
    )
    return checkout