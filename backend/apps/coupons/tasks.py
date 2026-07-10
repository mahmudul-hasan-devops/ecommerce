from celery import shared_task
from django.utils import timezone


@shared_task
def deactivate_expired_coupons():
    from .models import Coupon
    updated = Coupon.objects.filter(is_active=True, expiry_date__lt=timezone.now()).update(is_active=False)
    return f"Deactivated {updated} expired coupons"
