import django_filters
from .models import Product


class ProductFilter(django_filters.FilterSet):
    category = django_filters.CharFilter(field_name='category__slug')
    category_id = django_filters.NumberFilter(field_name='category__id')
    brand = django_filters.CharFilter(field_name='brand__slug')
    brand_id = django_filters.NumberFilter(field_name='brand__id')
    min_price = django_filters.NumberFilter(field_name='price', lookup_expr='gte')
    max_price = django_filters.NumberFilter(field_name='price', lookup_expr='lte')
    min_rating = django_filters.NumberFilter(field_name='rating_avg', lookup_expr='gte')
    has_discount = django_filters.BooleanFilter(method='filter_has_discount')
    in_stock = django_filters.BooleanFilter(method='filter_in_stock')
    is_featured = django_filters.BooleanFilter()
    is_new_arrival = django_filters.BooleanFilter()
    is_best_seller = django_filters.BooleanFilter()
    tag = django_filters.CharFilter(field_name='tags__slug')

    class Meta:
        model = Product
        fields = ['status', 'category', 'brand', 'is_featured']

    def filter_has_discount(self, queryset, name, value):
        if value:
            return queryset.filter(discount_price__isnull=False, discount_price__gt=0)
        return queryset

    def filter_in_stock(self, queryset, name, value):
        if value:
            return queryset.filter(inventory__available_quantity__gt=0)
        return queryset.filter(inventory__available_quantity=0)
