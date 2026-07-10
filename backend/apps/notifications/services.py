from django.utils import timezone
from .models import Notification, EmailLog
from apps.common.tasks import send_email_task


def create_notification(user, title, message, notification_type='general',
                        priority='medium', link='', metadata=None):
    return Notification.objects.create(
        user=user, title=title, message=message,
        notification_type=notification_type, priority=priority,
        link=link, metadata=metadata or {},
    )


def send_email_notification(to_email, subject, body, html_body=None):
    log = EmailLog.objects.create(to_email=to_email, subject=subject, body=body, status='queued')
    try:
        send_email_task.delay(subject, body, [to_email], html_body)
        log.status = 'sent'
        log.sent_at = timezone.now()
        log.save(update_fields=['status', 'sent_at'])
    except Exception as e:
        log.status = 'failed'
        log.error_message = str(e)
        log.save(update_fields=['status', 'error_message'])
    return log
