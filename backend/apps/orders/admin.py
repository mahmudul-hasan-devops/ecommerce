from django.contrib import admin
from .models import Order, OrderItem, OrderStatusHistory, Invoice, ReturnRequest


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ('line_total',)


class OrderStatusHistoryInline(admin.TabularInline):
    model = OrderStatusHistory
    extra = 0
    readonly_fields = ('status', 'changed_by', 'remarks', 'created_at')
    can_delete = False


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('order_number', 'customer', 'grand_total', 'order_status', 'payment_status', 'created_at')
    list_filter = ('order_status', 'payment_status', 'payment_method')
    search_fields = ('order_number', 'customer__email', 'tracking_number')
    inlines = [OrderItemInline, OrderStatusHistoryInline]
    readonly_fields = ('order_number', 'grand_total', 'subtotal', 'discount', 'tax', 'shipping_cost')


@admin.register(Invoice)
class InvoiceAdmin(admin.ModelAdmin):
    list_display = ('invoice_number', 'order', 'issued_date')


@admin.register(ReturnRequest)
class ReturnRequestAdmin(admin.ModelAdmin):
    list_display = ('order', 'reason', 'status', 'created_at')
    list_filter = ('status', 'reason')


admin.site.register(OrderItem)
admin.site.register(OrderStatusHistory)
