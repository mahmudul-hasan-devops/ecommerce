import csv
from io import StringIO, BytesIO
from django.core.files.base import ContentFile


def generate_orders_report_csv(queryset):
    buf = StringIO()
    writer = csv.writer(buf)
    writer.writerow(['Order #', 'Customer', 'Payment Status', 'Order Status', 'Grand Total', 'Created'])
    for o in queryset.select_related('customer'):
        writer.writerow([
            o.order_number, o.customer.email, o.payment_status,
            o.order_status, str(o.grand_total), o.created_at.isoformat(),
        ])
    return ContentFile(buf.getvalue().encode('utf-8'))


def generate_products_report_csv(queryset):
    buf = StringIO()
    writer = csv.writer(buf)
    writer.writerow(['SKU', 'Name', 'Category', 'Brand', 'Price', 'Stock', 'Status'])
    for p in queryset.select_related('category', 'brand'):
        try:
            stock = p.inventory.available_quantity
        except Exception:
            stock = 0
        writer.writerow([
            p.sku, p.name,
            p.category.name if p.category else '',
            p.brand.name if p.brand else '',
            str(p.price), stock, p.status,
        ])
    return ContentFile(buf.getvalue().encode('utf-8'))


def generate_customers_report_csv(queryset):
    buf = StringIO()
    writer = csv.writer(buf)
    writer.writerow(['Email', 'Phone', 'Active', 'Created'])
    for u in queryset:
        writer.writerow([u.email, u.phone or '', u.is_active, u.created_at.isoformat()])
    return ContentFile(buf.getvalue().encode('utf-8'))
