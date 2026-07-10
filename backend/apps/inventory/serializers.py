from rest_framework import serializers
from .models import Inventory, VariantInventory, InventoryLog


class InventorySerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_sku = serializers.CharField(source='product.sku', read_only=True)
    available_quantity = serializers.IntegerField(read_only=True)
    is_low_stock = serializers.BooleanField(read_only=True)
    is_out_of_stock = serializers.BooleanField(read_only=True)

    class Meta:
        model = Inventory
        fields = [
            'id', 'product', 'product_name', 'product_sku', 'quantity',
            'reserved_quantity', 'available_quantity', 'incoming_quantity',
            'low_stock_threshold', 'safety_stock',
            'is_low_stock', 'is_out_of_stock',
            'last_restocked_at', 'created_at', 'updated_at',
        ]


class VariantInventorySerializer(serializers.ModelSerializer):
    variant_name = serializers.CharField(source='variant.variant_name', read_only=True)
    available_quantity = serializers.IntegerField(read_only=True)

    class Meta:
        model = VariantInventory
        fields = [
            'id', 'variant', 'variant_name', 'quantity',
            'reserved_quantity', 'available_quantity', 'low_stock_threshold',
        ]


class InventoryLogSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)

    class Meta:
        model = InventoryLog
        fields = [
            'id', 'product', 'product_name', 'variant', 'transaction_type',
            'quantity_change', 'previous_stock', 'new_stock',
            'reason', 'reference_id', 'user', 'user_email', 'created_at',
        ]


class StockAdjustmentSerializer(serializers.Serializer):
    quantity_change = serializers.IntegerField()
    reason = serializers.CharField(max_length=255)
    transaction_type = serializers.ChoiceField(
        choices=['purchase', 'adjustment', 'return', 'damage', 'expired'],
        default='adjustment',
    )
