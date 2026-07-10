from django.contrib import admin
from .models import Payment, PaymentTransaction, Refund


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ('order', 'gateway', 'amount', 'currency', 'status', 'paid_at', 'created_at')
    list_filter = ('gateway', 'status', 'currency')
    search_fields = ('transaction_id', 'gateway_transaction_id', 'order__order_number')


@admin.register(PaymentTransaction)
class PaymentTransactionAdmin(admin.ModelAdmin):
    list_display = ('payment', 'event_type', 'status', 'created_at')
    list_filter = ('event_type', 'status')


@admin.register(Refund)
class RefundAdmin(admin.ModelAdmin):
    list_display = ('order', 'amount', 'status', 'processed_at')
    list_filter = ('status',)
