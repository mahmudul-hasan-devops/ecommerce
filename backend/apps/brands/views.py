from rest_framework import viewsets, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend

from apps.common.permissions import ReadOnlyOrAdmin
from .models import Brand
from .serializers import BrandSerializer


class BrandViewSet(viewsets.ModelViewSet):
    queryset = Brand.objects.filter(status=True)
    serializer_class = BrandSerializer
    permission_classes = [ReadOnlyOrAdmin]
    lookup_field = 'slug'
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['is_featured', 'status', 'country_of_origin']
    search_fields = ['name', 'description']
    ordering_fields = ['display_order', 'name', 'created_at']
    ordering = ['display_order', 'name']

    @action(detail=False, methods=['get'])
    def featured(self, request):
        qs = Brand.objects.filter(is_featured=True, status=True).order_by('display_order')
        serializer = BrandSerializer(qs, many=True, context={'request': request})
        return Response({'success': True, 'data': serializer.data})
