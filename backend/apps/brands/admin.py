from django.contrib import admin
from .models import Brand


@admin.register(Brand)
class BrandAdmin(admin.ModelAdmin):
    list_display = ('name', 'country_of_origin', 'is_featured', 'status', 'display_order')
    list_filter = ('status', 'is_featured', 'country_of_origin')
    search_fields = ('name',)
    prepopulated_fields = {'slug': ('name',)}
