from django.db import models
from django.core.validators import MinValueValidator
from apps.common.models import TimeStampedModel
from apps.products.models import Product, ProductVariant


class Inventory(TimeStampedModel):
    product = models.OneToOneField(Product, on_delete=models.CASCADE, related_name='inventory')
    quantity = models.IntegerField(default=0, validators=[MinValueValidator(0)])
    reserved_quantity = models.IntegerField(default=0, validators=[MinValueValidator(0)])
    incoming_quantity = models.IntegerField(default=0, validators=[MinValueValidator(0)])
    low_stock_threshold = models.IntegerField(default=5)
    safety_stock = models.IntegerField(default=0)
    last_restocked_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'inventory'

    def __str__(self):
        return f"{self.product.name} - Stock: {self.available_quantity}"

    @property
    def available_quantity(self):
        return max(0, self.quantity - self.reserved_quantity)

    @property
    def is_low_stock(self):
        return self.available_quantity <= self.low_stock_threshold

    @property
    def is_out_of_stock(self):
        return self.available_quantity <= 0

    def reserve(self, qty):
        if self.available_quantity < qty:
            from apps.common.exceptions import InsufficientStockError
            raise InsufficientStockError(f"Only {self.available_quantity} available.")
        self.reserved_quantity += qty
        self.save(update_fields=['reserved_quantity'])

    def release(self, qty):
        self.reserved_quantity = max(0, self.reserved_quantity - qty)
        self.save(update_fields=['reserved_quantity'])

    def commit_sale(self, qty):
        self.quantity = max(0, self.quantity - qty)
        self.reserved_quantity = max(0, self.reserved_quantity - qty)
        self.save(update_fields=['quantity', 'reserved_quantity'])


class VariantInventory(TimeStampedModel):
    variant = models.OneToOneField(ProductVariant, on_delete=models.CASCADE, related_name='inventory')
    quantity = models.IntegerField(default=0, validators=[MinValueValidator(0)])
    reserved_quantity = models.IntegerField(default=0, validators=[MinValueValidator(0)])
    low_stock_threshold = models.IntegerField(default=5)

    class Meta:
        db_table = 'variant_inventory'

    @property
    def available_quantity(self):
        return max(0, self.quantity - self.reserved_quantity)

    def reserve(self, qty):
        if self.available_quantity < qty:
            from apps.common.exceptions import InsufficientStockError
            raise InsufficientStockError(f"Only {self.available_quantity} available.")
        self.reserved_quantity += qty
        self.save(update_fields=['reserved_quantity'])

    def release(self, qty):
        self.reserved_quantity = max(0, self.reserved_quantity - qty)
        self.save(update_fields=['reserved_quantity'])

    def commit_sale(self, qty):
        self.quantity = max(0, self.quantity - qty)
        self.reserved_quantity = max(0, self.reserved_quantity - qty)
        self.save(update_fields=['quantity', 'reserved_quantity'])


class InventoryLog(TimeStampedModel):
    TRANSACTION_TYPES = (
        ('purchase', 'Purchase'),
        ('sale', 'Sale'),
        ('adjustment', 'Manual Adjustment'),
        ('return', 'Return'),
        ('refund', 'Refund'),
        ('damage', 'Damage'),
        ('expired', 'Expired'),
        ('reservation', 'Reservation'),
        ('release', 'Release'),
    )

    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='inventory_logs')
    variant = models.ForeignKey(ProductVariant, on_delete=models.SET_NULL, null=True, blank=True, related_name='inventory_logs')
    transaction_type = models.CharField(max_length=20, choices=TRANSACTION_TYPES, db_index=True)
    quantity_change = models.IntegerField()
    previous_stock = models.IntegerField()
    new_stock = models.IntegerField()
    reason = models.CharField(max_length=255, blank=True)
    reference_id = models.CharField(max_length=100, blank=True, db_index=True)
    user = models.ForeignKey('users.User', on_delete=models.SET_NULL, null=True, blank=True)

    class Meta:
        db_table = 'inventory_logs'
        ordering = ['-created_at']
