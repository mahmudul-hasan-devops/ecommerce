from celery import shared_task
from .services import send_email_notification, create_notification


@shared_task
def send_order_confirmation(order_id):
    from apps.orders.models import Order
    try:
        order = Order.objects.get(pk=order_id)
    except Order.DoesNotExist:
        return f"Order {order_id} not found"

    subject = f"Order Confirmation - {order.order_number}"
    body = (
        f"Hi {order.customer.email},\n\n"
        f"Thank you for your order.\n"
        f"Order Number: {order.order_number}\n"
        f"Total: {order.grand_total} {order.payments.first().currency if order.payments.exists() else 'BDT'}\n\n"
        f"We will notify you once your order is processed."
    )
    send_email_notification(order.customer.email, subject, body)
    create_notification(
        user=order.customer,
        title="Order Placed",
        message=f"Your order {order.order_number} has been placed.",
        notification_type='order',
        priority='high',
        link=f"/orders/{order.id}",
    )
    return f"Order confirmation sent for {order.order_number}"


@shared_task
def send_shipping_notification(order_id, tracking_number=''):
    from apps.orders.models import Order
    try:
        order = Order.objects.get(pk=order_id)
    except Order.DoesNotExist:
        return

    subject = f"Your order is shipped - {order.order_number}"
    body = f"Your order {order.order_number} has been shipped.\nTracking: {tracking_number}"
    send_email_notification(order.customer.email, subject, body)
    create_notification(
        user=order.customer,
        title="Order Shipped",
        message=f"Order {order.order_number} shipped",
        notification_type='shipping',
        link=f"/orders/{order.id}",
    )


@shared_task
def send_delivery_notification(order_id):
    from apps.orders.models import Order
    try:
        order = Order.objects.get(pk=order_id)
    except Order.DoesNotExist:
        return
    subject = f"Delivered - {order.order_number}"
    body = f"Your order {order.order_number} has been delivered."
    send_email_notification(order.customer.email, subject, body)
    create_notification(
        user=order.customer,
        title="Order Delivered",
        message=f"Order {order.order_number} delivered",
        notification_type='delivery',
        link=f"/orders/{order.id}",
    )
