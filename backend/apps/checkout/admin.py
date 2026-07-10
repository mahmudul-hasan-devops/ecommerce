from django.contrib import admin
from .models import CheckoutSession


@admin.register(CheckoutSession)
class CheckoutSessionAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'payment_method', 'grand_total', 'status', 'created_at')
    list_filter = ('status', 'payment_method')
    search_fields = ('user__email', 'coupon_code')
