from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import Invoice


@receiver(post_save, sender=Invoice)
def queue_invoice_pdf(sender, instance, created, **kwargs):
    if created:
        try:
            from .tasks import generate_invoice_pdf
            generate_invoice_pdf.delay(instance.order_id)
        except Exception:
            pass
