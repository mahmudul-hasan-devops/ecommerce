from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.db.models import F
from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend

from apps.common.permissions import ReadOnlyOrAdmin, IsAdminUser
from .models import Product, ProductImage, ProductVariant, ProductTag, ProductAttribute
from .serializers import (
    ProductListSerializer, ProductDetailSerializer, ProductCreateUpdateSerializer,
    ProductImageSerializer, ProductVariantSerializer, ProductTagSerializer,
    ProductAttributeSerializer,
)
from .filters import ProductFilter


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.filter(status='published').select_related('category', 'brand').prefetch_related('images', 'variants', 'tags')
    permission_classes = [ReadOnlyOrAdmin]
    parser_classes = (MultiPartParser, FormParser, JSONParser)
    lookup_field = 'slug'
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = ProductFilter
    search_fields = ['name', 'sku', 'barcode', 'short_description']
    ordering_fields = ['created_at', 'price', 'sold_count', 'rating_avg', 'view_count', 'name']
    ordering = ['-created_at']

    def get_queryset(self):
        user = self.request.user
        # Admin sees all products including drafts
        if user.is_authenticated and getattr(user, 'role', None) == 'admin':
            return Product.objects.all().select_related('category', 'brand').prefetch_related('images', 'variants', 'tags')
        return Product.objects.filter(status='published').select_related('category', 'brand').prefetch_related('images', 'variants', 'tags')

    def get_serializer_class(self):
        if self.action == 'list':
            return ProductListSerializer
        if self.action in ('create', 'update', 'partial_update'):
            return ProductCreateUpdateSerializer
        return ProductDetailSerializer

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        Product.objects.filter(pk=instance.pk).update(view_count=F('view_count') + 1)
        instance.refresh_from_db(fields=['view_count'])
        serializer = self.get_serializer(instance)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def featured(self, request):
        qs = self.get_queryset().filter(is_featured=True)[:20]
        serializer = ProductListSerializer(qs, many=True, context={'request': request})
        return Response({'success': True, 'data': serializer.data})

    @action(detail=False, methods=['get'])
    def new_arrivals(self, request):
        qs = self.get_queryset().filter(is_new_arrival=True).order_by('-created_at')[:20]
        serializer = ProductListSerializer(qs, many=True, context={'request': request})
        return Response({'success': True, 'data': serializer.data})

    @action(detail=False, methods=['get'])
    def best_sellers(self, request):
        qs = self.get_queryset().filter(is_best_seller=True).order_by('-sold_count')[:20]
        serializer = ProductListSerializer(qs, many=True, context={'request': request})
        return Response({'success': True, 'data': serializer.data})

    @action(detail=True, methods=['get'])
    def related(self, request, slug=None):
        product = self.get_object()
        qs = Product.objects.filter(
            category=product.category, status='published'
        ).exclude(pk=product.pk)[:12]
        serializer = ProductListSerializer(qs, many=True, context={'request': request})
        return Response({'success': True, 'data': serializer.data})

    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser])
    def duplicate(self, request, slug=None):
        original = self.get_object()
        original.pk = None
        original.slug = None
        original.sku = None
        original.name = f"{original.name} (Copy)"
        original.status = 'draft'
        original.save()
        return Response({'success': True, 'data': ProductDetailSerializer(original, context={'request': request}).data}, status=201)

    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser])
    def archive(self, request, slug=None):
        product = self.get_object()
        product.status = 'archived'
        product.save(update_fields=['status'])
        return Response({'success': True, 'message': 'Product archived'})

    @action(detail=True, methods=['post'], permission_classes=[IsAdminUser])
    def publish(self, request, slug=None):
        from django.utils import timezone
        product = self.get_object()
        product.status = 'published'
        product.published_at = timezone.now()
        product.save(update_fields=['status', 'published_at'])
        return Response({'success': True, 'message': 'Product published'})


class ProductImageViewSet(viewsets.ModelViewSet):
    queryset = ProductImage.objects.all()
    serializer_class = ProductImageSerializer
    permission_classes = [IsAdminUser]


class ProductVariantViewSet(viewsets.ModelViewSet):
    queryset = ProductVariant.objects.all()
    serializer_class = ProductVariantSerializer
    permission_classes = [IsAdminUser]


class ProductTagViewSet(viewsets.ModelViewSet):
    queryset = ProductTag.objects.all()
    serializer_class = ProductTagSerializer
    permission_classes = [ReadOnlyOrAdmin]


class ProductAttributeViewSet(viewsets.ModelViewSet):
    queryset = ProductAttribute.objects.all()
    serializer_class = ProductAttributeSerializer
    permission_classes = [ReadOnlyOrAdmin]
