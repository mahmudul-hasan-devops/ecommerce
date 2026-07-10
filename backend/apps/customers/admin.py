from django.contrib import admin
from .models import CustomerProfile, CustomerAddress


@admin.register(CustomerProfile)
class CustomerProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'first_name', 'last_name', 'gender', 'created_at')
    search_fields = ('user__email', 'first_name', 'last_name')
    list_filter = ('gender', 'newsletter_opt_in')


@admin.register(CustomerAddress)
class CustomerAddressAdmin(admin.ModelAdmin):
    list_display = ('customer', 'label', 'city', 'is_default', 'created_at')
    list_filter = ('label', 'is_default', 'country')
    search_fields = ('customer__user__email', 'city', 'address_line')
