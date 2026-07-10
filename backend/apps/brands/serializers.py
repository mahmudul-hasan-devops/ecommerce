from rest_framework import serializers
from .models import Brand


class BrandSerializer(serializers.ModelSerializer):
    product_count = serializers.SerializerMethodField()

    class Meta:
        model = Brand
        fields = [
            'id', 'name', 'slug', 'description', 'logo',
            'country_of_origin', 'website', 'is_featured',
            'status', 'display_order', 'product_count',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'slug', 'created_at', 'updated_at']

    def get_product_count(self, obj):
        if hasattr(obj, 'products'):
            return obj.products.filter(is_deleted=False, status=True).count()
        return 0
