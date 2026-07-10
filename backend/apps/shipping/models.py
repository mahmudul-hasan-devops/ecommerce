from decimal import Decimal
from django.db import models
from apps.common.models import TimeStampedModel


class ShippingZone(TimeStampedModel):
    name = models.CharField(max_length=100, unique=True)
    countries = models.JSONField(default=list, blank=True)
    regions = models.JSONField(default=list, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'shipping_zones'

    def __str__(self):
        return self.name


class ShippingMethod(TimeStampedModel):
    zone = models.ForeignKey(ShippingZone, on_delete=models.CASCADE, related_name='methods')
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    base_cost = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    per_kg_cost = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    free_shipping_threshold = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    estimated_days_min = models.PositiveIntegerField(default=1)
    estimated_days_max = models.PositiveIntegerField(default=7)
    is_active = models.BooleanField(default=True)
    display_order = models.IntegerField(default=0)

    class Meta:
        db_table = 'shipping_methods'
        ordering = ['display_order', 'base_cost']

    def __str__(self):
        return f"{self.name} ({self.zone.name})"

    def calculate_cost(self, order_value=Decimal('0.00'), total_weight=Decimal('0.00')):
        if self.free_shipping_threshold and order_value >= self.free_shipping_threshold:
            return Decimal('0.00')
        return (self.base_cost + (self.per_kg_cost * total_weight)).quantize(Decimal('0.01'))
