from decimal import Decimal
from django.db import transaction
from django.utils import timezone

from apps.inventory.services import reserve_stock, release_stock, commit_sale
from apps.common.exceptions import InsufficientStockError
from .models import Order, OrderItem, OrderStatusHistory, Invoice


@transaction.atomic
def create_order_from_checkout(checkout, user=None):
    cart = checkout.cart
    if not cart or not cart.items.exists():
        raise ValueError('Cart is empty')

    # Reserve stock for every item; if any fails, transaction rolls back.
    for item in cart.items.all():
        try:
            reserve_stock(item.product, item.quantity, reference_id=f"cart:{cart.id}", user=user)
        except InsufficientStockError as e:
            raise ValueError(str(e))

    order = Order.objects.create(
        customer=user,
        guest_email=checkout.shipping_address.get('email', '') if not user else '',
        shipping_address=checkout.shipping_address,
        billing_address=checkout.billing_address,
        subtotal=checkout.subtotal,
        discount=checkout.discount,
        tax=checkout.tax,
        shipping_cost=checkout.shipping_cost,
        grand_total=checkout.grand_total,
        coupon_code=checkout.coupon_code,
        shipping_method=checkout.shipping_method,
        payment_method=checkout.payment_method,
        order_status='pending',
        payment_status='pending',
        notes=checkout.notes,
    )

    for cart_item in cart.items.all():
        OrderItem.objects.create(
            order=order,
            product=cart_item.product,
            variant=cart_item.variant,
            product_name=cart_item.product.name,
            product_sku=cart_item.product.sku,
            variant_name=cart_item.variant.variant_name if cart_item.variant else '',
            quantity=cart_item.quantity,
            unit_price=cart_item.unit_price,
            discount_amount=cart_item.discount_amount,
        )

    OrderStatusHistory.objects.create(
        order=order, status='pending', changed_by=user, remarks='Order placed'
    )

    Invoice.objects.create(order=order)

    # Deactivate cart
    cart.is_active = False
    cart.save(update_fields=['is_active'])
    cart.items.all().delete()

    # Coupon usage
    if order.coupon_code:
        try:
            from apps.coupons.models import Coupon, CouponUsage
            coupon = Coupon.objects.filter(code__iexact=order.coupon_code).first()
            if coupon:
                CouponUsage.objects.create(
                    coupon=coupon, user=user,
                    order_id=order.order_number, discount_amount=order.discount,
                )
                coupon.used_count += 1
                coupon.save(update_fields=['used_count'])
        except Exception:
            pass

    # COD auto-confirm
    if order.payment_method == 'cod':
        confirm_cod_order(order)

    # Queue notification
    try:
        from apps.notifications.tasks import send_order_confirmation
        send_order_confirmation.delay(order.id)
    except Exception:
        pass

    return order


@transaction.atomic
def confirm_cod_order(order):
    order.order_status = 'confirmed'
    order.save(update_fields=['order_status'])
    OrderStatusHistory.objects.create(
        order=order, status='confirmed', remarks='Cash on Delivery selected'
    )


@transaction.atomic
def mark_order_paid(order, transaction_id=''):
    order.payment_status = 'paid'
    if order.order_status == 'pending':
        order.order_status = 'confirmed'
    order.save(update_fields=['payment_status', 'order_status'])
    OrderStatusHistory.objects.create(
        order=order, status='confirmed', remarks=f'Payment confirmed. TXN: {transaction_id}'
    )


@transaction.atomic
def cancel_order(order, reason='', user=None):
    if order.order_status in ('delivered', 'cancelled', 'refunded'):
        raise ValueError('Order cannot be cancelled in current status')

    # Release reserved stock if not delivered
    for item in order.items.all():
        try:
            release_stock(item.product, item.quantity, reference_id=order.order_number, user=user)
        except Exception:
            pass

    order.order_status = 'cancelled'
    order.cancelled_at = timezone.now()
    order.cancellation_reason = reason
    order.save(update_fields=['order_status', 'cancelled_at', 'cancellation_reason'])
    OrderStatusHistory.objects.create(order=order, status='cancelled', changed_by=user, remarks=reason)


@transaction.atomic
def update_order_status(order, new_status, user=None, remarks=''):
    if new_status == order.order_status:
        return order

    order.order_status = new_status
    if new_status == 'delivered':
        order.delivered_at = timezone.now()
        # Commit inventory sale on delivery
        for item in order.items.all():
            try:
                commit_sale(item.product, item.quantity, reference_id=order.order_number, user=user)
                item.product.sold_count = (item.product.sold_count or 0) + item.quantity
                item.product.save(update_fields=['sold_count'])
            except Exception:
                pass
    elif new_status == 'shipped':
        pass

    order.save()
    OrderStatusHistory.objects.create(order=order, status=new_status, changed_by=user, remarks=remarks)
    return order
