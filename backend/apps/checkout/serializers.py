from rest_framework import serializers
from .models import CheckoutSession


class AddressSerializer(serializers.Serializer):
    email = serializers.EmailField(required=False, allow_blank=True) # <-- ADD THIS LINE
    full_name = serializers.CharField(max_length=200)
    phone = serializers.CharField(max_length=20)
    country = serializers.CharField(max_length=100)
    division = serializers.CharField(max_length=100, required=False, allow_blank=True)
    city = serializers.CharField(max_length=100)
    area = serializers.CharField(max_length=100, required=False, allow_blank=True)
    postal_code = serializers.CharField(max_length=20, required=False, allow_blank=True)
    address_line = serializers.CharField()
    landmark = serializers.CharField(max_length=200, required=False, allow_blank=True)


class InitiateCheckoutSerializer(serializers.Serializer):
    shipping_address = AddressSerializer()
    billing_address = AddressSerializer(required=False)
    shipping_method_id = serializers.IntegerField()
    payment_method = serializers.ChoiceField(choices=[
        'sslcommerz', 'stripe', 'paypal', 'bkash', 'nagad', 'rocket', 'cod',
    ])
    coupon_code = serializers.CharField(required=False, allow_blank=True)
    notes = serializers.CharField(required=False, allow_blank=True)


class CheckoutSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = CheckoutSession
        fields = [
            'id', 'shipping_address', 'billing_address', 'shipping_method',
            'payment_method', 'coupon_code', 'subtotal', 'discount', 'tax',
            'shipping_cost', 'grand_total', 'status', 'created_at',
        ]
