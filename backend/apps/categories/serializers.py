from rest_framework import serializers
from .models import Category


class CategoryMiniSerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'image', 'icon']


class CategorySerializer(serializers.ModelSerializer):
    children = serializers.SerializerMethodField()
    product_count = serializers.SerializerMethodField()
    parent_name = serializers.CharField(source='parent.name', read_only=True)

    class Meta:
        model = Category
        fields = [
            'id', 'parent', 'parent_name', 'name', 'slug', 'description',
            'image', 'icon', 'display_order', 'is_featured', 'status',
            'meta_title', 'meta_description', 'meta_keywords',
            'children', 'product_count', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'slug', 'created_at', 'updated_at']

    def get_children(self, obj):
        children = obj.children.filter(is_deleted=False, status=True)
        return CategoryMiniSerializer(children, many=True, context=self.context).data

    def get_product_count(self, obj):
        if hasattr(obj, 'products'):
            return obj.products.filter(is_deleted=False, status=True).count()
        return 0


class CategoryTreeSerializer(serializers.ModelSerializer):
    children = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'image', 'icon', 'display_order', 'children']

    def get_children(self, obj):
        children = obj.children.filter(is_deleted=False, status=True).order_by('display_order', 'name')
        return CategoryTreeSerializer(children, many=True, context=self.context).data
