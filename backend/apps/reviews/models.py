from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from apps.common.models import TimeStampedModel
from apps.users.models import User
from apps.products.models import Product


class Review(TimeStampedModel):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='reviews')
    customer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reviews')
    order_item = models.ForeignKey(
        'orders.OrderItem', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='reviews'
    )
    rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    title = models.CharField(max_length=255, blank=True)
    review = models.TextField(blank=True)
    is_verified_purchase = models.BooleanField(default=False)
    approved = models.BooleanField(default=False, db_index=True)
    helpful_count = models.PositiveIntegerField(default=0)
    admin_reply = models.TextField(blank=True)

    class Meta:
        db_table = 'reviews'
        ordering = ['-created_at']
        unique_together = ('product', 'customer', 'order_item')
        indexes = [
            models.Index(fields=['product', 'approved']),
            models.Index(fields=['customer']),
        ]


class ReviewImage(TimeStampedModel):
    review = models.ForeignKey(Review, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='reviews/')

    class Meta:
        db_table = 'review_images'


class ReviewHelpful(TimeStampedModel):
    review = models.ForeignKey(Review, on_delete=models.CASCADE, related_name='helpfuls')
    user = models.ForeignKey(User, on_delete=models.CASCADE)

    class Meta:
        db_table = 'review_helpfuls'
        unique_together = ('review', 'user')
