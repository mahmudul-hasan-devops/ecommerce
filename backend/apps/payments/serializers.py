from rest_framework import serializers
from .models import Payment, PaymentTransaction, Refund


class PaymentSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(source='order.order_number', read_only=True)

    class Meta:
        model = Payment
        fields = [
            'id', 'order', 'order_number', 'gateway', 'transaction_id',
            'gateway_transaction_id', 'amount', 'currency', 'status',
            'payment_url', 'paid_at', 'created_at',
        ]
        read_only_fields = ['id', 'transaction_id', 'gateway_transaction_id', 'status', 'payment_url', 'paid_at', 'created_at']


class InitiatePaymentSerializer(serializers.Serializer):
    order_id = serializers.IntegerField()


class RefundSerializer(serializers.ModelSerializer):
    class Meta:
        model = Refund
        fields = ['id', 'order', 'payment', 'amount', 'reason', 'status', 'gateway_refund_id', 'processed_at', 'notes', 'created_at']
        read_only_fields = ['id', 'status', 'gateway_refund_id', 'processed_at', 'created_at']


class PaymentTransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = PaymentTransaction
        fields = ['id', 'payment', 'event_type', 'event_id', 'status', 'created_at']
