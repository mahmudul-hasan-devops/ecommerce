from rest_framework import viewsets
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from decimal import Decimal

from apps.common.permissions import ReadOnlyOrAdmin
from apps.common.response import success_response, error_response
from .models import ShippingZone, ShippingMethod
from .serializers import ShippingZoneSerializer, ShippingMethodSerializer


class ShippingZoneViewSet(viewsets.ModelViewSet):
    queryset = ShippingZone.objects.filter(is_active=True).prefetch_related('methods')
    serializer_class = ShippingZoneSerializer
    permission_classes = [ReadOnlyOrAdmin]


class ShippingMethodViewSet(viewsets.ModelViewSet):
    queryset = ShippingMethod.objects.filter(is_active=True)
    serializer_class = ShippingMethodSerializer
    permission_classes = [ReadOnlyOrAdmin]


class CalculateShippingView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        method_id = request.data.get('method_id')
        order_value = Decimal(str(request.data.get('order_value', '0')))
        total_weight = Decimal(str(request.data.get('total_weight', '0')))

        try:
            method = ShippingMethod.objects.get(pk=method_id, is_active=True)
        except ShippingMethod.DoesNotExist:
            return error_response('Shipping method not found', status_code=404)

        cost = method.calculate_cost(order_value, total_weight)
        return success_response('Shipping calculated', data={
            'method_id': method.id,
            'method_name': method.name,
            'cost': str(cost),
            'estimated_days_min': method.estimated_days_min,
            'estimated_days_max': method.estimated_days_max,
        })
