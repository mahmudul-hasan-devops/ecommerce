from rest_framework import serializers
from .models import CustomerProfile, CustomerAddress


class CustomerAddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomerAddress
        fields = [
            'id', 'label', 'full_name', 'phone', 'country', 'division',
            'city', 'area', 'postal_code', 'address_line', 'landmark',
            'is_default', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class CustomerProfileSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(source='user.email', read_only=True)
    phone = serializers.CharField(source='user.phone', read_only=True)
    addresses = CustomerAddressSerializer(many=True, read_only=True)
    full_name = serializers.CharField(read_only=True)

    class Meta:
        model = CustomerProfile
        fields = [
            'id', 'email', 'phone', 'first_name', 'last_name', 'full_name',
            'gender', 'birth_date', 'avatar', 'newsletter_opt_in',
            'addresses', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'email', 'phone', 'created_at', 'updated_at']


class CustomerProfileUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomerProfile
        fields = ['first_name', 'last_name', 'gender', 'birth_date', 'avatar', 'newsletter_opt_in']


class CustomerAdminSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(source='user.email', read_only=True)
    phone = serializers.CharField(source='user.phone', read_only=True)
    is_active = serializers.BooleanField(source='user.is_active', read_only=True)
    total_orders = serializers.SerializerMethodField()
    total_spent = serializers.SerializerMethodField()

    class Meta:
        model = CustomerProfile
        fields = [
            'id', 'email', 'phone', 'first_name', 'last_name', 'gender',
            'birth_date', 'is_active', 'total_orders', 'total_spent', 'created_at',
        ]

    def get_total_orders(self, obj):
        return getattr(obj, '_order_count', obj.user.orders.count() if hasattr(obj.user, 'orders') else 0)

    def get_total_spent(self, obj):
        try:
            from apps.orders.models import Order
            from django.db.models import Sum
            total = Order.objects.filter(
                customer=obj.user, payment_status='paid'
            ).aggregate(t=Sum('grand_total'))['t']
            return float(total or 0)
        except Exception:
            return 0
