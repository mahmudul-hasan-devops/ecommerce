from rest_framework import serializers
from .models import Cart, CartItem
from apps.products.models import Product, ProductVariant


class CartItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_slug = serializers.CharField(source='product.slug', read_only=True)
    product_sku = serializers.CharField(source='product.sku', read_only=True)
    variant_name = serializers.CharField(source='variant.variant_name', read_only=True)
    product_image = serializers.SerializerMethodField()
    line_total = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    available_stock = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = [
            'id', 'product', 'product_name', 'product_slug', 'product_sku',
            'product_image', 'variant', 'variant_name', 'quantity',
            'unit_price', 'discount_amount', 'line_total', 'available_stock',
            'created_at',
        ]
        read_only_fields = ['id', 'unit_price', 'created_at']

    def get_product_image(self, obj):
        request = self.context.get('request')
        img = obj.product.images.filter(is_primary=True).first() or obj.product.images.first()
        if img and img.image:
            return request.build_absolute_uri(img.image.url) if request else img.image.url
        return None

    def get_available_stock(self, obj):
        try:
            return obj.product.inventory.available_quantity
        except Exception:
            return 0


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_items = serializers.IntegerField(read_only=True)
    subtotal = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    total_discount = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    grand_total = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)

    class Meta:
        model = Cart
        fields = [
            'id', 'currency', 'items', 'total_items',
            'subtotal', 'total_discount', 'grand_total',
            'created_at', 'updated_at',
        ]


class AddToCartSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    variant_id = serializers.IntegerField(required=False, allow_null=True)
    quantity = serializers.IntegerField(min_value=1, default=1)

    def validate(self, attrs):
        try:
            product = Product.objects.get(pk=attrs['product_id'], status='published')
        except Product.DoesNotExist:
            raise serializers.ValidationError('Product not found or not available.')

        variant = None
        if attrs.get('variant_id'):
            try:
                variant = ProductVariant.objects.get(pk=attrs['variant_id'], product=product, is_active=True)
            except ProductVariant.DoesNotExist:
                raise serializers.ValidationError('Variant not found.')

        # Stock check
        try:
            stock = variant.inventory.available_quantity if variant else product.inventory.available_quantity
        except Exception:
            stock = 0
        if stock < attrs['quantity']:
            raise serializers.ValidationError(f'Only {stock} in stock.')

        attrs['product'] = product
        attrs['variant'] = variant
        return attrs


class UpdateCartItemSerializer(serializers.Serializer):
    quantity = serializers.IntegerField(min_value=1)
