from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework import viewsets, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend

from apps.common.permissions import ReadOnlyOrAdmin
from .models import Category
from .serializers import CategorySerializer, CategoryTreeSerializer


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.filter(status=True)
    serializer_class = CategorySerializer
    permission_classes = [ReadOnlyOrAdmin]
    lookup_field = 'slug'
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['parent', 'is_featured', 'status']
    search_fields = ['name', 'description']
    ordering_fields = ['display_order', 'name', 'created_at']
    ordering = ['display_order', 'name']

    @action(detail=False, methods=['get'])
    def tree(self, request):
        roots = Category.objects.filter(parent__isnull=True, status=True).order_by('display_order', 'name')
        serializer = CategoryTreeSerializer(roots, many=True, context={'request': request})
        return Response({'success': True, 'data': serializer.data})

    @action(detail=False, methods=['get'])
    def featured(self, request):
        qs = Category.objects.filter(is_featured=True, status=True).order_by('display_order')
        serializer = CategorySerializer(qs, many=True, context={'request': request})
        return Response({'success': True, 'data': serializer.data})
