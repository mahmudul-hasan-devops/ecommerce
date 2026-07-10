from celery import shared_task
from datetime import timedelta
from django.utils import timezone


@shared_task
def cleanup_abandoned_guest_carts(days=30):
    from .models import Cart
    cutoff = timezone.now() - timedelta(days=days)
    qs = Cart.objects.filter(customer__isnull=True, updated_at__lt=cutoff)
    count = qs.count()
    qs.delete()
    return f"Deleted {count} abandoned guest carts"
