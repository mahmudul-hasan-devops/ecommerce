from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter

from apps.common.permissions import IsAdminUser
from apps.common.response import success_response, error_response
from .models import Order, ReturnRequest
from .serializers import (
    OrderSerializer, OrderListSerializer,
    UpdateOrderStatusSerializer, ReturnRequestSerializer,
)
from .services import cancel_order, update_order_status


class MyOrderViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_fields = ['order_status', 'payment_status']
    ordering_fields = ['created_at', 'grand_total']
    ordering = ['-created_at']

    def get_queryset(self):
        return Order.objects.filter(customer=self.request.user).prefetch_related(
            'items', 'items__product', 'status_history'
        ).select_related('invoice', 'shipping_method')

    def get_serializer_class(self):
        if self.action == 'list':
            return OrderListSerializer
        return OrderSerializer

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        order = self.get_object()
        reason = request.data.get('reason', '')
        try:
            cancel_order(order, reason=reason, user=request.user)
        except ValueError as e:
            return error_response(str(e))
        return success_response('Order cancelled', data=OrderSerializer(order, context={'request': request}).data)

    @action(detail=True, methods=['post'])
    def request_return(self, request, pk=None):
        order = self.get_object()
        if order.order_status != 'delivered':
            return error_response('Only delivered orders can be returned')
        serializer = ReturnRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        rr = ReturnRequest.objects.create(
            order=order,
            reason=serializer.validated_data['reason'],
            description=serializer.validated_data.get('description', ''),
        )
        order.order_status = 'return_requested'
        order.save(update_fields=['order_status'])
        return success_response(
            'Return requested',
            data=ReturnRequestSerializer(rr).data,
            status_code=status.HTTP_201_CREATED,
        )


class OrderAdminViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all().prefetch_related('items', 'status_history').select_related('customer')
    serializer_class = OrderSerializer
    permission_classes = [IsAdminUser]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['order_status', 'payment_status', 'payment_method', 'customer']
    search_fields = ['order_number', 'customer__email', 'tracking_number']
    ordering = ['-created_at']

    def get_serializer_class(self):
        if self.action == 'list':
            return OrderListSerializer
        return OrderSerializer

    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        order = self.get_object()
        serializer = UpdateOrderStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        update_order_status(
            order, serializer.validated_data['status'],
            user=request.user, remarks=serializer.validated_data.get('remarks', '')
        )
        return success_response('Status updated', data=OrderSerializer(order, context={'request': request}).data)

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        order = self.get_object()
        reason = request.data.get('reason', 'Cancelled by admin')
        cancel_order(order, reason=reason, user=request.user)
        return success_response('Order cancelled')


class ReturnRequestViewSet(viewsets.ModelViewSet):
    queryset = ReturnRequest.objects.select_related('order').all()
    serializer_class = ReturnRequestSerializer
    permission_classes = [IsAdminUser]

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        rr = self.get_object()
        rr.status = 'approved'
        rr.admin_notes = request.data.get('admin_notes', rr.admin_notes)
        rr.save()
        rr.order.order_status = 'return_approved'
        rr.order.save(update_fields=['order_status'])
        return success_response('Return approved')

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        rr = self.get_object()
        rr.status = 'rejected'
        rr.admin_notes = request.data.get('admin_notes', rr.admin_notes)
        rr.save()
        return success_response('Return rejected')
