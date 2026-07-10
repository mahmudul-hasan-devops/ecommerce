import json
import traceback
import uuid
from rest_framework import serializers
from .models import (
    Product, ProductImage, ProductVariant, ProductTag,
    ProductAttribute, ProductAttributeValue,
)
from apps.categories.serializers import CategoryMiniSerializer
from apps.brands.serializers import BrandSerializer


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ['id', 'image', 'alt_text', 'is_primary', 'sort_order']


class ProductTagSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductTag
        fields = ['id', 'name', 'slug']


class ProductAttributeSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductAttribute
        fields = ['id', 'name', 'slug', 'is_filterable']


class ProductAttributeValueSerializer(serializers.ModelSerializer):
    attribute_name = serializers.CharField(source='attribute.name', read_only=True)

    class Meta:
        model = ProductAttributeValue
        fields = ['id', 'attribute', 'attribute_name', 'value']


class ProductVariantSerializer(serializers.ModelSerializer):
    final_price = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    stock = serializers.SerializerMethodField()

    class Meta:
        model = ProductVariant
        fields = [
            'id', 'variant_sku', 'variant_name', 'price_adjustment',
            'final_price', 'image', 'barcode', 'attributes', 'is_active', 'stock',
        ]

    def get_stock(self, obj):
        try:
            from apps.inventory.models import VariantInventory
            inv = VariantInventory.objects.filter(variant=obj).first()
            return inv.available_quantity if inv else 0
        except Exception:
            return 0


class ProductListSerializer(serializers.ModelSerializer):
    category = CategoryMiniSerializer(read_only=True)
    brand_name = serializers.CharField(source='brand.name', read_only=True)
    primary_image = serializers.SerializerMethodField()
    effective_price = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    discount_percentage = serializers.FloatField(read_only=True)
    in_stock = serializers.BooleanField(read_only=True)
    
    # এডমিন প্যানেল এবং ওয়েবসাইটের জন্য সেফ ফিল্ড
    stock = serializers.SerializerMethodField()
    stock_quantity = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id', 'sku', 'name', 'slug', 'category', 'brand_name',
            'price', 'discount_price', 'effective_price', 'discount_percentage',
            'primary_image', 'rating_avg', 'rating_count', 'in_stock',
            'is_featured', 'is_new_arrival', 'is_best_seller', 'status',
            'stock', 'stock_quantity'
        ]

    def get_primary_image(self, obj):
        request = self.context.get('request')
        primary = obj.images.filter(is_primary=True).first() or obj.images.first()
        if primary and primary.image:
            url = primary.image.url
            return request.build_absolute_uri(url) if request else url
        return None

    def get_stock(self, obj):
        try: return obj.inventory.available_quantity
        except Exception: return 0
        
    def get_stock_quantity(self, obj):
        try: return obj.inventory.available_quantity
        except Exception: return 0


class ProductDetailSerializer(serializers.ModelSerializer):
    category = CategoryMiniSerializer(read_only=True)
    brand = BrandSerializer(read_only=True)
    images = ProductImageSerializer(many=True, read_only=True)
    variants = ProductVariantSerializer(many=True, read_only=True)
    tags = ProductTagSerializer(many=True, read_only=True)
    attribute_values = ProductAttributeValueSerializer(many=True, read_only=True)
    effective_price = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    discount_percentage = serializers.FloatField(read_only=True)
    in_stock = serializers.BooleanField(read_only=True)
    
    # আগের অবস্থায় ফিরিয়ে আনা হয়েছে
    stock = serializers.SerializerMethodField()
    stock_quantity = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id', 'sku', 'barcode', 'name', 'slug', 'category', 'brand',
            'product_type', 'short_description', 'description',
            'specifications', 'features',
            'price', 'discount_price', 'effective_price', 'discount_percentage',
            'tax_rate', 'weight', 'length', 'width', 'height',
            'warranty_info', 'return_policy',
            'status', 'is_featured', 'is_new_arrival', 'is_best_seller',
            'view_count', 'sold_count', 'rating_avg', 'rating_count',
            'in_stock', 'stock', 'stock_quantity',
            'images', 'variants', 'tags', 'attribute_values',
            'meta_title', 'meta_description', 'meta_keywords', 'canonical_url',
            'created_at', 'updated_at',
        ]

    def get_stock(self, obj):
        try: return obj.inventory.available_quantity
        except Exception: return 0
        
    def get_stock_quantity(self, obj):
        try: return obj.inventory.available_quantity
        except Exception: return 0


class ProductCreateUpdateSerializer(serializers.ModelSerializer):
    primary_image = serializers.ImageField(write_only=True, required=False)
    uploaded_images = serializers.ListField(
        child=serializers.ImageField(allow_empty_file=False, use_url=False),
        write_only=True, required=False
    )
    stock = serializers.IntegerField(write_only=True, required=False, default=0)
    low_stock_threshold = serializers.IntegerField(write_only=True, required=False, default=5)
    sku = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    variants_data = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = Product
        fields = [
            'id', 'category', 'brand', 'sku', 'barcode', 'name', 'slug',
            'product_type', 'short_description', 'description',
            'specifications', 'features',
            'price', 'discount_price', 'cost_price', 'tax_rate',
            'weight', 'length', 'width', 'height',
            'warranty_info', 'return_policy',
            'status', 'is_featured', 'is_new_arrival', 'is_best_seller',
            'tags', 'meta_title', 'meta_description', 'meta_keywords', 'canonical_url',
            'primary_image', 'uploaded_images', 'stock', 'low_stock_threshold', 'variants_data',
        ]
        read_only_fields = ['id', 'slug']

    def validate(self, attrs):
        price = attrs.get('price', getattr(self.instance, 'price', None))
        discount = attrs.get('discount_price')
        if discount is not None and price is not None and discount >= price:
            raise serializers.ValidationError({'discount_price': 'Discount must be less than price.'})
        return attrs

    def _save_inventory(self, product, stock, low_stock):
        if stock is None or product.product_type == 'variable': 
            return # Variable প্রোডাক্ট হলে মূল ইনভেন্টরি সেভ হবে না, ভ্যারিয়েন্টেরটা হবে
            
        from django.apps import apps
        try:
            Inventory = apps.get_model('inventory', 'Inventory')
        except LookupError:
            try: Inventory = apps.get_model('inventory', 'ProductInventory')
            except LookupError: return

        try:
            inv_obj, created = Inventory.objects.get_or_create(product=product)
            if hasattr(inv_obj, 'quantity'): inv_obj.quantity = stock
            elif hasattr(inv_obj, 'stock_quantity'): inv_obj.stock_quantity = stock
            elif hasattr(inv_obj, 'stock'): inv_obj.stock = stock
            else: inv_obj.available_quantity = stock
                
            if low_stock is not None and hasattr(inv_obj, 'low_stock_threshold'):
                inv_obj.low_stock_threshold = low_stock
            inv_obj.save()
        except Exception:
            pass

    def _save_images(self, product, primary_image, uploaded_images):
        from apps.products.models import ProductImage
        try:
            if primary_image:
                ProductImage.objects.filter(product=product, is_primary=True).delete()
                ProductImage.objects.create(product=product, image=primary_image, is_primary=True, sort_order=1)
            for index, img in enumerate(uploaded_images):
                ProductImage.objects.create(product=product, image=img, is_primary=False, sort_order=index+2)
        except Exception:
            pass

    # 🔴 এই ফাংশনে Strict Error Handling অ্যাড করা হয়েছে
    def _save_variants(self, product, variants_json):
        if not variants_json or product.product_type != 'variable':
            return
            
        try:
            variants_list = json.loads(variants_json)
            from apps.products.models import ProductVariant
            from django.apps import apps
            
            try:
                VariantInventory = apps.get_model('inventory', 'VariantInventory')
            except LookupError:
                VariantInventory = None

            # যে ভ্যারিয়েন্টগুলো ফ্রন্টএন্ড থেকে মুছে ফেলা হয়েছে, সেগুলো ডাটাবেস থেকেও মুছে ফেলা হচ্ছে
            existing_skus = [v.get('variant_sku') for v in variants_list if v.get('variant_sku')]
            if existing_skus:
                ProductVariant.objects.filter(product=product).exclude(variant_sku__in=existing_skus).delete()

            for v_data in variants_list:
                v_sku = v_data.get('variant_sku')
                
                # যদি ফ্রন্টএন্ড থেকে SKU না আসে বা খালি আসে, তবে ইউনিক SKU তৈরি করে নিবে (Duplicate Error এড়াতে)
                if not v_sku or str(v_sku).strip() == '':
                    v_sku = f"VAR-{product.id}-{uuid.uuid4().hex[:6].upper()}"

                # ভ্যারিয়েন্ট সেভ
                variant, _ = ProductVariant.objects.update_or_create(
                    product=product,
                    variant_sku=v_sku,
                    defaults={
                        'variant_name': v_data.get('variant_name', 'Default'),
                        'price_adjustment': v_data.get('price_adjustment', 0.00) or 0.00,
                        'attributes': v_data.get('attributes', {}),
                        'is_active': True
                    }
                )
                
                # ভ্যারিয়েন্টের স্টক সেভ
                if VariantInventory and 'stock' in v_data:
                    v_inv, _ = VariantInventory.objects.get_or_create(variant=variant)
                    stock_val = int(v_data.get('stock', 0))
                    
                    if hasattr(v_inv, 'quantity'): v_inv.quantity = stock_val
                    elif hasattr(v_inv, 'stock_quantity'): v_inv.stock_quantity = stock_val
                    elif hasattr(v_inv, 'stock'): v_inv.stock = stock_val
                    else: v_inv.available_quantity = stock_val
                    v_inv.save()
                    
        except Exception as e:
            # 🔴 কোনো এরর হলে সেটি ফ্রন্টএন্ডে শো করবে এবং প্রোডাক্ট সেভ হতে দিবে না
            raise serializers.ValidationError({"variants_error": f"Failed to save variants. Detail: {str(e)}"})

    def create(self, validated_data):
        primary_image = validated_data.pop('primary_image', None)
        uploaded_images = validated_data.pop('uploaded_images', [])
        stock = validated_data.pop('stock', 0)
        low_stock = validated_data.pop('low_stock_threshold', 5)
        variants_data = validated_data.pop('variants_data', None)
        
        product = super().create(validated_data)
        
        self._save_images(product, primary_image, uploaded_images)
        self._save_inventory(product, stock, low_stock)
        self._save_variants(product, variants_data) # কল করা হলো
        
        return product

    def update(self, instance, validated_data):
        primary_image = validated_data.pop('primary_image', None)
        uploaded_images = validated_data.pop('uploaded_images', [])
        stock = validated_data.pop('stock', None)
        low_stock = validated_data.pop('low_stock_threshold', None)
        variants_data = validated_data.pop('variants_data', None)
        
        product = super().update(instance, validated_data)
        
        self._save_images(product, primary_image, uploaded_images)
        self._save_inventory(product, stock, low_stock)
        self._save_variants(product, variants_data) # কল করা হলো
        
        return product