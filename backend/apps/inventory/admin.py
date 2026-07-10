from django.contrib import admin
from .models import Inventory, VariantInventory, InventoryLog


@admin.register(Inventory)
class InventoryAdmin(admin.ModelAdmin):
    list_display = ('product', 'quantity', 'reserved_quantity', 'low_stock_threshold', 'updated_at')
    search_fields = ('product__name', 'product__sku')


@admin.register(VariantInventory)
class VariantInventoryAdmin(admin.ModelAdmin):
    list_display = ('variant', 'quantity', 'reserved_quantity')


@admin.register(InventoryLog)
class InventoryLogAdmin(admin.ModelAdmin):
    list_display = ('product', 'transaction_type', 'quantity_change', 'previous_stock', 'new_stock', 'created_at')
    list_filter = ('transaction_type',)
    search_fields = ('product__name', 'reference_id')
