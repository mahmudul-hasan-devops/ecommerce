from celery import shared_task
from io import BytesIO


@shared_task
def generate_invoice_pdf(order_id):
    from .models import Order
    from reportlab.lib.pagesizes import A4
    from reportlab.lib import colors
    from reportlab.lib.styles import getSampleStyleSheet
    from reportlab.platypus import (
        SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
    )
    from django.core.files.base import ContentFile

    try:
        order = Order.objects.get(pk=order_id)
    except Order.DoesNotExist:
        return f"Order {order_id} not found"

    invoice = getattr(order, 'invoice', None)
    if not invoice:
        return f"Invoice missing for order {order_id}"

    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, title=f"Invoice {invoice.invoice_number}")
    styles = getSampleStyleSheet()
    story = []

    story.append(Paragraph(f"<b>Invoice #{invoice.invoice_number}</b>", styles['Title']))
    story.append(Spacer(1, 12))
    story.append(Paragraph(f"Order #: {order.order_number}", styles['Normal']))
    story.append(Paragraph(f"Date: {invoice.issued_date}", styles['Normal']))
    story.append(Paragraph(f"Customer: {order.customer.email}", styles['Normal']))
    story.append(Spacer(1, 12))

    shipping = order.shipping_address or {}
    ship_text = ", ".join(str(v) for v in [
        shipping.get('full_name', ''), shipping.get('phone', ''),
        shipping.get('address_line', ''), shipping.get('city', ''),
        shipping.get('country', ''),
    ] if v)
    story.append(Paragraph(f"<b>Ship To:</b> {ship_text}", styles['Normal']))
    story.append(Spacer(1, 12))

    data = [['Product', 'SKU', 'Qty', 'Unit Price', 'Line Total']]
    for item in order.items.all():
        data.append([
            item.product_name, item.product_sku, str(item.quantity),
            f"{item.unit_price:.2f}", f"{item.line_total:.2f}",
        ])

    table = Table(data, hAlign='LEFT')
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#4f46e5')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
        ('ALIGN', (2, 0), (-1, -1), 'RIGHT'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
    ]))
    story.append(table)
    story.append(Spacer(1, 12))

    totals = [
        ['Subtotal', f"{order.subtotal:.2f}"],
        ['Discount', f"-{order.discount:.2f}"],
        ['Tax', f"{order.tax:.2f}"],
        ['Shipping', f"{order.shipping_cost:.2f}"],
        ['Grand Total', f"{order.grand_total:.2f}"],
    ]
    tot_table = Table(totals, hAlign='RIGHT')
    tot_table.setStyle(TableStyle([
        ('FONTNAME', (0, -1), (-1, -1), 'Helvetica-Bold'),
        ('LINEABOVE', (0, -1), (-1, -1), 1, colors.black),
    ]))
    story.append(tot_table)

    doc.build(story)
    pdf = buffer.getvalue()
    buffer.close()

    invoice.pdf_file.save(f"invoice_{invoice.invoice_number}.pdf", ContentFile(pdf), save=True)
    return f"Invoice PDF generated for {order.order_number}"
