from rest_framework import serializers
from .models import ShippingZone, ShippingMethod


class ShippingMethodSerializer(serializers.ModelSerializer):
    zone_name = serializers.CharField(source='zone.name', read_only=True)

    class Meta:
        model = ShippingMethod
        fields = [
            'id', 'zone', 'zone_name', 'name', 'description',
            'base_cost', 'per_kg_cost', 'free_shipping_threshold',
            'estimated_days_min', 'estimated_days_max',
            'is_active', 'display_order',
        ]


class ShippingZoneSerializer(serializers.ModelSerializer):
    methods = ShippingMethodSerializer(many=True, read_only=True)

    class Meta:
        model = ShippingZone
        fields = ['id', 'name', 'countries', 'regions', 'is_active', 'methods']
