from django.contrib import admin
from .models import Review, ReviewImage, ReviewHelpful


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ('product', 'customer', 'rating', 'approved', 'is_verified_purchase', 'created_at')
    list_filter = ('approved', 'rating', 'is_verified_purchase')
    search_fields = ('product__name', 'customer__email', 'review')


admin.site.register(ReviewImage)
admin.site.register(ReviewHelpful)
