from django.db import models
from apps.common.models import TimeStampedModel
from apps.users.models import User
from apps.products.models import Product


class Wishlist(TimeStampedModel):
    customer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='wishlists')
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='wishlisted_by')

    class Meta:
        db_table = 'wishlists'
        unique_together = ('customer', 'product')
        ordering = ['-created_at']
