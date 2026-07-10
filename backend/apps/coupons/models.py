from decimal import Decimal
from django.db import models
from django.utils import timezone
from apps.common.models import TimeStampedModel
from apps.users.models import User
from apps.products.models import Product
from apps.categories.models import Category


class Coupon(TimeStampedModel):
    DISCOUNT_TYPE_CHOICES = (
        ('percentage', 'Percentage'),
        ('fixed', 'Fixed Amount'),
        ('free_shipping', 'Free Shipping'),
    )

    code = models.CharField(max_length=100, unique=True, db_index=True)
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    discount_type = models.CharField(max_length=20, choices=DISCOUNT_TYPE_CHOICES, default='percentage')
    discount_value = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    minimum_order = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    maximum_discount = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)

    usage_limit = models.PositiveIntegerField(null=True, blank=True)
    usage_limit_per_user = models.PositiveIntegerField(default=1)
    used_count = models.PositiveIntegerField(default=0)

    applicable_products = models.ManyToManyField(Product, blank=True, related_name='coupons')
    applicable_categories = models.ManyToManyField(Category, blank=True, related_name='coupons')

    valid_from = models.DateTimeField(default=timezone.now)
    expiry_date = models.DateTimeField()
    is_active = models.BooleanField(default=True, db_index=True)

    class Meta:
        db_table = 'coupons'
        ordering = ['-created_at']

    def __str__(self):
        return self.code

    def is_valid(self):
        now = timezone.now()
        if not self.is_active:
            return False, 'Coupon is inactive'
        if self.valid_from > now:
            return False, 'Coupon is not yet valid'
        if self.expiry_date < now:
            return False, 'Coupon has expired'
        if self.usage_limit and self.used_count >= self.usage_limit:
            return False, 'Coupon usage limit reached'
        return True, 'Valid'

    def can_user_use(self, user):
        if not user or not user.is_authenticated:
            return True
        used = CouponUsage.objects.filter(coupon=self, user=user).count()
        return used < self.usage_limit_per_user

    def calculate_discount(self, subtotal):
        if self.discount_type == 'percentage':
            discount = subtotal * (self.discount_value / Decimal('100'))
        elif self.discount_type == 'fixed':
            discount = self.discount_value
        else:
            discount = Decimal('0.00')
        if self.maximum_discount and discount > self.maximum_discount:
            discount = self.maximum_discount
        if discount > subtotal:
            discount = subtotal
        return discount.quantize(Decimal('0.01'))


class CouponUsage(TimeStampedModel):
    coupon = models.ForeignKey(Coupon, on_delete=models.CASCADE, related_name='usages')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='coupon_usages')
    order_id = models.CharField(max_length=100, blank=True)
    discount_amount = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))

    class Meta:
        db_table = 'coupon_usages'
        ordering = ['-created_at']
