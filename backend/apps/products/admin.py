from django.contrib import admin
from .models import (
    Product, ProductImage, ProductVariant, ProductTag,
    ProductAttribute, ProductAttributeValue,
)


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1


class ProductVariantInline(admin.TabularInline):
    model = ProductVariant
    extra = 0


class ProductAttributeValueInline(admin.TabularInline):
    model = ProductAttributeValue
    extra = 1


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'sku', 'category', 'brand', 'price', 'status', 'is_featured', 'created_at')
    list_filter = ('status', 'is_featured', 'is_new_arrival', 'is_best_seller', 'category', 'brand')
    search_fields = ('name', 'sku', 'barcode')
    prepopulated_fields = {'slug': ('name',)}
    inlines = [ProductImageInline, ProductVariantInline, ProductAttributeValueInline]
    filter_horizontal = ('tags',)


@admin.register(ProductTag)
class ProductTagAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug')
    prepopulated_fields = {'slug': ('name',)}


@admin.register(ProductAttribute)
class ProductAttributeAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'is_filterable')
    prepopulated_fields = {'slug': ('name',)}


@admin.register(ProductVariant)
class ProductVariantAdmin(admin.ModelAdmin):
    list_display = ('product', 'variant_sku', 'variant_name', 'price_adjustment', 'is_active')
    search_fields = ('variant_sku', 'variant_name', 'product__name')


admin.site.register(ProductImage)
admin.site.register(ProductAttributeValue)
