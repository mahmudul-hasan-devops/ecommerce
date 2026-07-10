from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django_filters.rest_framework import DjangoFilterBackend

from apps.common.permissions import IsAdminUser
from apps.common.response import success_response, error_response
from apps.orders.models import Order, OrderItem
from .models import Review, ReviewHelpful
from .serializers import ReviewSerializer, ReviewCreateSerializer


class ReviewViewSet(viewsets.ModelViewSet):
    queryset = Review.objects.filter(approved=True).select_related('customer', 'product').prefetch_related('images')
    permission_classes = [AllowAny]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['product', 'rating']
    ordering_fields = ['created_at', 'rating', 'helpful_count']
    ordering = ['-created_at']

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy', 'mark_helpful'):
            return [IsAuthenticated()]
        return [AllowAny()]

    def get_serializer_class(self):
        if self.action == 'create':
            return ReviewCreateSerializer
        return ReviewSerializer

    def perform_create(self, serializer):
        user = self.request.user
        product = serializer.validated_data['product']

        # Verified purchase check
        verified = OrderItem.objects.filter(
            order__customer=user,
            order__order_status='delivered',
            product=product,
        ).exists()
        if not verified:
            raise serializers_error('Only delivered-order customers can review')

        # Business rule: approved=False until admin moderates
        serializer.save(customer=user, is_verified_purchase=verified, approved=False)

    @action(detail=True, methods=['post'])
    def mark_helpful(self, request, pk=None):
        review = self.get_object()
        obj, created = ReviewHelpful.objects.get_or_create(review=review, user=request.user)
        if created:
            review.helpful_count += 1
            review.save(update_fields=['helpful_count'])
            return success_response('Marked as helpful')
        return success_response('Already marked as helpful')


def serializers_error(msg):
    from rest_framework.exceptions import ValidationError
    raise ValidationError(msg)


class ReviewAdminViewSet(viewsets.ModelViewSet):
    queryset = Review.objects.all().select_related('customer', 'product')
    serializer_class = ReviewSerializer
    permission_classes = [IsAdminUser]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['approved', 'rating', 'product']
    search_fields = ['review', 'title', 'customer__email']

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        review = self.get_object()
        review.approved = True
        review.save(update_fields=['approved'])
        try:
            from apps.products.tasks import recalculate_product_rating
            recalculate_product_rating.delay(review.product_id)
        except Exception:
            pass
        return success_response('Review approved')

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        review = self.get_object()
        review.approved = False
        review.save(update_fields=['approved'])
        return success_response('Review rejected')

    @action(detail=True, methods=['post'])
    def reply(self, request, pk=None):
        review = self.get_object()
        review.admin_reply = request.data.get('reply', '')
        review.save(update_fields=['admin_reply'])
        return success_response('Reply saved')
