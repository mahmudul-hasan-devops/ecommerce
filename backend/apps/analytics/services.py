from datetime import timedelta
from django.utils import timezone
from django.db.models import Sum, Count, Avg, F, Q, DecimalField
from django.db.models.functions import TruncDate


def get_dashboard_kpis():
    from apps.orders.models import Order
    from apps.users.models import User
    from apps.products.models import Product

    now = timezone.now()
    today = now.date()
    month_start = today.replace(day=1)

    today_orders = Order.objects.filter(created_at__date=today)
    month_orders = Order.objects.filter(created_at__date__gte=month_start)

    return {
        'today_revenue': float(today_orders.filter(payment_status='paid').aggregate(t=Sum('grand_total'))['t'] or 0),
        'today_orders': today_orders.count(),
        'pending_orders': Order.objects.filter(order_status='pending').count(),
        'processing_orders': Order.objects.filter(order_status='processing').count(),
        'delivered_orders_today': today_orders.filter(order_status='delivered').count(),
        'cancelled_orders_today': today_orders.filter(order_status='cancelled').count(),
        'total_customers': User.objects.filter(role='customer').count(),
        'new_customers_today': User.objects.filter(role='customer', created_at__date=today).count(),
        'total_products': Product.objects.filter(status='published').count(),
        'month_revenue': float(month_orders.filter(payment_status='paid').aggregate(t=Sum('grand_total'))['t'] or 0),
        'month_orders': month_orders.count(),
        'aov': float(month_orders.filter(payment_status='paid').aggregate(a=Avg('grand_total'))['a'] or 0),
    }


def get_sales_trend(days=30):
    from apps.orders.models import Order
    since = timezone.now().date() - timedelta(days=days)
    qs = (Order.objects
          .filter(created_at__date__gte=since, payment_status='paid')
          .annotate(day=TruncDate('created_at'))
          .values('day')
          .annotate(revenue=Sum('grand_total'), orders=Count('id'))
          .order_by('day'))
    return [
        {'date': str(r['day']), 'revenue': float(r['revenue'] or 0), 'orders': r['orders']}
        for r in qs
    ]


def get_top_products(limit=10):
    from apps.orders.models import OrderItem
    qs = (OrderItem.objects
          .values('product_id', 'product_name')
          .annotate(qty_sold=Sum('quantity'), revenue=Sum('line_total'))
          .order_by('-qty_sold')[:limit])
    return [
        {
            'product_id': r['product_id'],
            'product_name': r['product_name'],
            'qty_sold': r['qty_sold'] or 0,
            'revenue': float(r['revenue'] or 0),
        }
        for r in qs
    ]


def get_top_customers(limit=10):
    from apps.orders.models import Order
    qs = (Order.objects
          .filter(payment_status='paid')
          .values('customer_id', 'customer__email')
          .annotate(total_spent=Sum('grand_total'), order_count=Count('id'))
          .order_by('-total_spent')[:limit])
    return [
        {
            'customer_id': r['customer_id'],
            'email': r['customer__email'],
            'total_spent': float(r['total_spent'] or 0),
            'order_count': r['order_count'],
        }
        for r in qs
    ]


def get_revenue_by_gateway():
    from apps.payments.models import Payment
    qs = (Payment.objects
          .filter(status='paid')
          .values('gateway')
          .annotate(total=Sum('amount'), count=Count('id')))
    return [{'gateway': r['gateway'], 'total': float(r['total'] or 0), 'count': r['count']} for r in qs]
