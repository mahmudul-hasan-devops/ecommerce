from celery import shared_task
from django.utils import timezone


@shared_task
def process_export_job(job_id):
    from .models import ExportJob
    from .services import (
        generate_orders_report_csv, generate_products_report_csv, generate_customers_report_csv,
    )
    from apps.orders.models import Order
    from apps.products.models import Product
    from apps.users.models import User

    try:
        job = ExportJob.objects.get(pk=job_id)
    except ExportJob.DoesNotExist:
        return

    job.status = 'processing'
    job.save(update_fields=['status'])

    try:
        if job.report_type == 'orders':
            qs = Order.objects.all()
            content = generate_orders_report_csv(qs)
            filename = f'orders_{timezone.now().strftime("%Y%m%d_%H%M%S")}.csv'
        elif job.report_type == 'products':
            qs = Product.objects.all()
            content = generate_products_report_csv(qs)
            filename = f'products_{timezone.now().strftime("%Y%m%d_%H%M%S")}.csv'
        elif job.report_type == 'customers':
            qs = User.objects.filter(role='customer')
            content = generate_customers_report_csv(qs)
            filename = f'customers_{timezone.now().strftime("%Y%m%d_%H%M%S")}.csv'
        else:
            raise ValueError(f'Unknown report type: {job.report_type}')

        job.file.save(filename, content, save=False)
        job.status = 'completed'
        job.completed_at = timezone.now()
        job.save()
    except Exception as e:
        job.status = 'failed'
        job.error_message = str(e)
        job.save(update_fields=['status', 'error_message'])
