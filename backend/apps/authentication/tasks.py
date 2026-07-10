from celery import shared_task
from apps.common.tasks import send_email_task


@shared_task
def send_welcome_email(user_email, user_name):
    subject = "Welcome to our store!"
    message = f"Hi {user_name},\n\nThank you for registering. Happy shopping!"
    send_email_task.delay(subject, message, [user_email])
    return f"Welcome email queued for {user_email}"


@shared_task
def cleanup_expired_otps():
    from django.utils import timezone
    from .models import OTPCode
    OTPCode.objects.filter(expires_at__lt=timezone.now(), is_used=False).update(is_used=True)
    return "Expired OTPs marked as used"
