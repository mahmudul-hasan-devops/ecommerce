from rest_framework import serializers

from apps.categories.serializers import CategoryMiniSerializer
from .models import Page, Banner, BlogPost, BlogCategory, HomepageSection


class PageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Page
        fields = [
            'id', 'title', 'slug', 'content', 'excerpt', 'featured_image', 'status',
            'meta_title', 'meta_description', 'meta_keywords',
            'published_at', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'slug', 'created_at', 'updated_at']


class BannerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Banner
        fields = [
            'id', 'title', 'subtitle', 'image', 'banner_type', 'button_text',
            'link_url', 'start_date', 'end_date', 'display_order', 'is_active',
        ]


class BlogCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = BlogCategory
        fields = ['id', 'name', 'slug']


class BlogPostSerializer(serializers.ModelSerializer):
    author_email = serializers.CharField(source='author.email', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = BlogPost
        fields = [
            'id', 'title', 'slug', 'author', 'author_email',
            'category', 'category_name', 'excerpt', 'content', 'featured_image',
            'tags', 'status', 'reading_time', 'view_count',
            'meta_title', 'meta_description',
            'published_at', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'slug', 'view_count', 'created_at', 'updated_at']



class HomepageSectionSerializer(serializers.ModelSerializer):
    # Front-end এ ক্যাটাগরির ডিটেইলস পাঠানোর জন্য
    categories_details = CategoryMiniSerializer(source='selected_categories', many=True, read_only=True)
    
    class Meta:
        model = HomepageSection
        fields = '__all__'