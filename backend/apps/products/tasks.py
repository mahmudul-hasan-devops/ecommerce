from celery import shared_task


@shared_task
def recalculate_product_rating(product_id):
    from django.db.models import Avg, Count
    from .models import Product
    try:
        product = Product.objects.get(pk=product_id)
    except Product.DoesNotExist:
        return
    try:
        from apps.reviews.models import Review
        agg = Review.objects.filter(product=product, approved=True).aggregate(
            avg=Avg('rating'), cnt=Count('id')
        )
        product.rating_avg = round(agg['avg'] or 0, 2)
        product.rating_count = agg['cnt'] or 0
        product.save(update_fields=['rating_avg', 'rating_count'])
    except Exception:
        pass
