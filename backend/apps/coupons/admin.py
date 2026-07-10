from django.contrib import admin
from .models import Coupon, CouponUsage


@admin.register(Coupon)
class CouponAdmin(admin.ModelAdmin):
    list_display = ('code', 'discount_type', 'discount_value', 'minimum_order', 'is_active', 'expiry_date', 'used_count')
    list_filter = ('discount_type', 'is_active')
    search_fields = ('code', 'name')
    filter_horizontal = ('applicable_products', 'applicable_categories')


@admin.register(CouponUsage)
class CouponUsageAdmin(admin.ModelAdmin):
    list_display = ('coupon', 'user', 'discount_amount', 'created_at')
    search_fields = ('coupon__code', 'user__email')
