from rest_framework import serializers
from .models import Order, OrderItem, OrderStatusHistory, Invoice, ReturnRequest


class OrderItemSerializer(serializers.ModelSerializer):
    product_image = serializers.SerializerMethodField()
    product_slug = serializers.CharField(source='product.slug', read_only=True)
    # 🔴 Variant name extraction
    variant_details = serializers.SerializerMethodField()

    class Meta:
        model = OrderItem
        fields = [
            'id', 'product', 'product_slug', 'variant', 'product_name', 'product_sku',
            'variant_name', 'variant_details', 'quantity', 'unit_price', 'discount_amount',
            'tax_amount', 'line_total', 'product_image',
        ]

    def get_product_image(self, obj):
        request = self.context.get('request')
        img = obj.product.images.filter(is_primary=True).first() or obj.product.images.first()
        if img and img.image:
            return request.build_absolute_uri(img.image.url) if request else img.image.url
        return None

    def get_variant_details(self, obj):
        if obj.variant:
            return {
                "name": obj.variant.variant_name,
                "attributes": obj.variant.attributes
            }
        return None


class OrderStatusHistorySerializer(serializers.ModelSerializer):
    changed_by_email = serializers.CharField(source='changed_by.email', read_only=True)

    class Meta:
        model = OrderStatusHistory
        fields = ['id', 'status', 'changed_by', 'changed_by_email', 'remarks', 'created_at']


class InvoiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Invoice
        fields = ['id', 'invoice_number', 'pdf_file', 'issued_date', 'created_at']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    status_history = OrderStatusHistorySerializer(many=True, read_only=True)
    invoice = InvoiceSerializer(read_only=True)
    customer_email = serializers.CharField(source='customer.email', read_only=True)

    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'customer', 'customer_email',
            'shipping_address', 'billing_address',
            'subtotal', 'discount', 'tax', 'shipping_cost', 'grand_total',
            'coupon_code', 'shipping_method', 'payment_method',
            'order_status', 'payment_status',
            'tracking_number', 'estimated_delivery', 'delivered_at',
            'cancelled_at', 'cancellation_reason', 'notes',
            'items', 'status_history', 'invoice',
            'created_at', 'updated_at',
        ]
        read_only_fields = [
            'id', 'order_number', 'customer', 'subtotal', 'discount', 'tax',
            'shipping_cost', 'grand_total', 'created_at', 'updated_at',
        ]


class OrderListSerializer(serializers.ModelSerializer):
    item_count = serializers.SerializerMethodField()
    # 🔴 Missing fields added for Frontend List View
    customer_email = serializers.CharField(source='customer.email', read_only=True)
    customer_name = serializers.CharField(source='customer.full_name', read_only=True)

    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'grand_total', 'order_status',
            'payment_status', 'payment_method', 'item_count', 'created_at',
            'shipping_address', 'customer_email', 'customer_name', 'subtotal', 'discount', 'shipping_cost', 'tax' # 🔴 These were missing!
        ]

    def get_item_count(self, obj):
        return obj.items.count()


class UpdateOrderStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=[c[0] for c in Order.ORDER_STATUS])
    remarks = serializers.CharField(required=False, allow_blank=True)


class ReturnRequestSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(source='order.order_number', read_only=True)

    class Meta:
        model = ReturnRequest
        fields = ['id', 'order', 'order_number', 'reason', 'description', 'status', 'admin_notes', 'created_at']
        read_only_fields = ['id', 'status', 'admin_notes', 'created_at']