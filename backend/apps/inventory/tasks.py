from celery import shared_task
from apps.common.tasks import send_email_task


@shared_task
def check_low_stock_alerts():
    from .models import Inventory
    low_stock = [i for i in Inventory.objects.select_related('product').all() if i.is_low_stock]
    if low_stock:
        lines = [f"- {i.product.name} (SKU: {i.product.sku}): {i.available_quantity} left" for i in low_stock[:50]]
        message = "Low stock alert:\n\n" + "\n".join(lines)
        # Send to admin(s); replace with configured admin email(s)
        from django.conf import settings
        admin_email = getattr(settings, 'DEFAULT_FROM_EMAIL', 'admin@example.com')
        send_email_task.delay('Low Stock Alert', message, [admin_email])
    return f"{len(low_stock)} low stock items"
