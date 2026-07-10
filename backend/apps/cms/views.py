from django.db.models import F
from django.utils import timezone
from rest_framework import viewsets, filters
from rest_framework.response import Response
from rest_framework.decorators import action
from django_filters.rest_framework import DjangoFilterBackend

from apps.common.permissions import ReadOnlyOrAdmin
from .models import Page, Banner, BlogPost, BlogCategory, HomepageSection
from .serializers import (
    PageSerializer, BannerSerializer, BlogPostSerializer,
    BlogCategorySerializer, HomepageSectionSerializer,
)


class PageViewSet(viewsets.ModelViewSet):
    queryset = Page.objects.filter(status='published')
    serializer_class = PageSerializer
    permission_classes = [ReadOnlyOrAdmin]
    lookup_field = 'slug'

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated and getattr(user, 'role', None) == 'admin':
            return Page.objects.all()
        return Page.objects.filter(status='published')


class BannerViewSet(viewsets.ModelViewSet):
    queryset = Banner.objects.all()
    serializer_class = BannerSerializer
    permission_classes = [ReadOnlyOrAdmin]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['banner_type', 'is_active']

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated and getattr(user, 'role', None) == 'admin':
            return Banner.objects.all()
        now = timezone.now()
        qs = Banner.objects.filter(is_active=True)
        qs = qs.filter(models_or_null_start(now)) if False else qs  # placeholder for clarity
        return qs.order_by('display_order')

    @action(detail=False, methods=['get'])
    def active(self, request):
        banner_type = request.query_params.get('type')
        now = timezone.now()
        qs = Banner.objects.filter(is_active=True)
        if banner_type:
            qs = qs.filter(banner_type=banner_type)
        # Filter by date range
        qs = [
            b for b in qs
            if (not b.start_date or b.start_date <= now) and (not b.end_date or b.end_date >= now)
        ]
        serializer = BannerSerializer(qs, many=True, context={'request': request})
        return Response({'success': True, 'data': serializer.data})


def models_or_null_start(now):
    # Retained for placeholder logic; real filter is in `active` action
    from django.db.models import Q
    return Q(start_date__lte=now) | Q(start_date__isnull=True)


class BlogCategoryViewSet(viewsets.ModelViewSet):
    queryset = BlogCategory.objects.all()
    serializer_class = BlogCategorySerializer
    permission_classes = [ReadOnlyOrAdmin]
    lookup_field = 'slug'


class BlogPostViewSet(viewsets.ModelViewSet):
    queryset = BlogPost.objects.filter(status='published').select_related('author', 'category')
    serializer_class = BlogPostSerializer
    permission_classes = [ReadOnlyOrAdmin]
    lookup_field = 'slug'
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'status']
    search_fields = ['title', 'content', 'excerpt']
    ordering_fields = ['published_at', 'created_at', 'view_count']

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated and getattr(user, 'role', None) == 'admin':
            return BlogPost.objects.all().select_related('author', 'category')
        return BlogPost.objects.filter(status='published').select_related('author', 'category')

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        BlogPost.objects.filter(pk=instance.pk).update(view_count=F('view_count') + 1)
        instance.refresh_from_db(fields=['view_count'])
        serializer = self.get_serializer(instance)
        return Response(serializer.data)
    
    
from rest_framework.permissions import BasePermission, SAFE_METHODS
from .models import HomepageSection
from .serializers import HomepageSectionSerializer

# Custom permission: Anyone can read, only admin can edit
class IsAdminOrReadOnly(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS: return True
        return bool(request.user and request.user.is_staff)


class HomepageSectionViewSet(viewsets.ModelViewSet):
    queryset = HomepageSection.objects.all()
    serializer_class = HomepageSectionSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated and getattr(user, 'role', None) == 'admin':
            return HomepageSection.objects.all()
        return HomepageSection.objects.filter(is_enabled=True).order_by('display_order')




