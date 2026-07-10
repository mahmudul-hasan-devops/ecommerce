from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend

from apps.common.permissions import IsAdminUser
from apps.common.response import success_response, error_response
from .models import Inventory, VariantInventory, InventoryLog
from .serializers import (
    InventorySerializer, VariantInventorySerializer,
    InventoryLogSerializer, StockAdjustmentSerializer,
)
from .services import adjust_stock


class InventoryViewSet(viewsets.ModelViewSet):
    queryset = Inventory.objects.select_related('product').all()
    serializer_class = InventorySerializer
    permission_classes = [IsAdminUser]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['product__name', 'product__sku']
    ordering_fields = ['quantity', 'updated_at']

    @action(detail=True, methods=['post'])
    def adjust(self, request, pk=None):
        inventory = self.get_object()
        serializer = StockAdjustmentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            updated = adjust_stock(
                product=inventory.product,
                quantity_change=serializer.validated_data['quantity_change'],
                transaction_type=serializer.validated_data['transaction_type'],
                reason=serializer.validated_data['reason'],
                user=request.user,
            )
            return success_response('Stock adjusted', data=InventorySerializer(updated).data)
        except Exception as e:
            return error_response(str(e))

    @action(detail=False, methods=['get'])
    def low_stock(self, request):
        qs = [i for i in self.get_queryset() if i.is_low_stock]
        serializer = self.get_serializer(qs, many=True)
        return success_response('Low stock items', data=serializer.data)

    @action(detail=False, methods=['get'])
    def out_of_stock(self, request):
        qs = [i for i in self.get_queryset() if i.is_out_of_stock]
        serializer = self.get_serializer(qs, many=True)
        return success_response('Out of stock items', data=serializer.data)


class VariantInventoryViewSet(viewsets.ModelViewSet):
    queryset = VariantInventory.objects.select_related('variant').all()
    serializer_class = VariantInventorySerializer
    permission_classes = [IsAdminUser]


class InventoryLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = InventoryLog.objects.select_related('product', 'user').all()
    serializer_class = InventoryLogSerializer
    permission_classes = [IsAdminUser]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['product', 'transaction_type', 'user']
    ordering = ['-created_at']
