from celery import shared_task
from datetime import timedelta
from django.utils import timezone


@shared_task
def deactivate_stale_sessions():
    from .models import UserSession
    cutoff = timezone.now() - timedelta(days=30)
    UserSession.objects.filter(last_activity__lt=cutoff, is_active=True).update(is_active=False)
    return "Stale sessions deactivated"
