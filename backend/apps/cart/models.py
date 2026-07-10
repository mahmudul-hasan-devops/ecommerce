from decimal import Decimal
from django.db import models
from apps.common.models import TimeStampedModel
from apps.users.models import User
from apps.products.models import Product, ProductVariant


class Cart(TimeStampedModel):
    customer = models.ForeignKey(
        User, on_delete=models.CASCADE,
        related_name='carts', null=True, blank=True
    )
    session_key = models.CharField(max_length=255, blank=True, db_index=True)
    currency = models.CharField(max_length=10, default='BDT')
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'carts'
        ordering = ['-updated_at']

    def __str__(self):
        return f"Cart {self.pk} - {self.customer or self.session_key}"

    @property
    def total_items(self):
        return sum(item.quantity for item in self.items.all())

    @property
    def subtotal(self):
        return sum(item.line_total for item in self.items.all())

    @property
    def total_discount(self):
        return sum(item.discount_amount for item in self.items.all())

    @property
    def grand_total(self):
        return self.subtotal


class CartItem(TimeStampedModel):
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    variant = models.ForeignKey(ProductVariant, on_delete=models.SET_NULL, null=True, blank=True)
    quantity = models.PositiveIntegerField(default=1)
    unit_price = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    discount_amount = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))

    class Meta:
        db_table = 'cart_items'
        unique_together = ('cart', 'product', 'variant')
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if self.variant:
            self.unit_price = self.variant.final_price
        else:
            self.unit_price = self.product.effective_price
        super().save(*args, **kwargs)

    @property
    def line_total(self):
        return (self.unit_price * self.quantity) - self.discount_amount
