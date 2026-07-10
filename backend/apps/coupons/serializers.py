from rest_framework import serializers
from .models import Coupon, CouponUsage


class CouponSerializer(serializers.ModelSerializer):
    class Meta:
        model = Coupon
        fields = [
            'id', 'code', 'name', 'description', 'discount_type', 'discount_value',
            'minimum_order', 'maximum_discount', 'usage_limit', 'usage_limit_per_user',
            'used_count', 'applicable_products', 'applicable_categories',
            'valid_from', 'expiry_date', 'is_active', 'created_at',
        ]
        read_only_fields = ['id', 'used_count', 'created_at']


class ApplyCouponSerializer(serializers.Serializer):
    code = serializers.CharField(max_length=100)


class CouponUsageSerializer(serializers.ModelSerializer):
    coupon_code = serializers.CharField(source='coupon.code', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)

    class Meta:
        model = CouponUsage
        fields = ['id', 'coupon', 'coupon_code', 'user', 'user_email', 'order_id', 'discount_amount', 'created_at']
