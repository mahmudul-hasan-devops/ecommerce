from rest_framework import serializers
from .models import Review, ReviewImage


class ReviewImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ReviewImage
        fields = ['id', 'image']


class ReviewSerializer(serializers.ModelSerializer):
    customer_name = serializers.SerializerMethodField()
    customer_avatar = serializers.SerializerMethodField()
    product_name = serializers.CharField(source='product.name', read_only=True)
    images = ReviewImageSerializer(many=True, read_only=True)

    class Meta:
        model = Review
        fields = [
            'id', 'product', 'product_name', 'customer', 'customer_name', 'customer_avatar',
            'rating', 'title', 'review', 'is_verified_purchase', 'approved',
            'helpful_count', 'admin_reply', 'images', 'created_at',
        ]
        read_only_fields = [
            'id', 'customer', 'is_verified_purchase', 'approved',
            'helpful_count', 'admin_reply', 'created_at',
        ]

    def get_customer_name(self, obj):
        try:
            profile = obj.customer.customer_profile
            return profile.full_name
        except Exception:
            return obj.customer.email.split('@')[0]

    def get_customer_avatar(self, obj):
        try:
            request = self.context.get('request')
            if obj.customer.customer_profile.avatar:
                url = obj.customer.customer_profile.avatar.url
                return request.build_absolute_uri(url) if request else url
        except Exception:
            pass
        return None


class ReviewCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = ['product', 'order_item', 'rating', 'title', 'review']
