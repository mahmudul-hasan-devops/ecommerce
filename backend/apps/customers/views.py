from rest_framework import generics, viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter

from apps.common.permissions import IsAdminUser, IsCustomer
from apps.common.response import success_response
from .models import CustomerProfile, CustomerAddress
from .serializers import (
    CustomerProfileSerializer, CustomerProfileUpdateSerializer,
    CustomerAddressSerializer, CustomerAdminSerializer,
)


class MyProfileView(generics.RetrieveUpdateAPIView):
    permission_classes = [IsAuthenticated]

    def get_object(self):
        profile, _ = CustomerProfile.objects.get_or_create(user=self.request.user)
        return profile

    def get_serializer_class(self):
        if self.request.method in ('PUT', 'PATCH'):
            return CustomerProfileUpdateSerializer
        return CustomerProfileSerializer


class MyAddressViewSet(viewsets.ModelViewSet):
    serializer_class = CustomerAddressSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        profile, _ = CustomerProfile.objects.get_or_create(user=self.request.user)
        return CustomerAddress.objects.filter(customer=profile)

    def perform_create(self, serializer):
        profile, _ = CustomerProfile.objects.get_or_create(user=self.request.user)
        serializer.save(customer=profile)

    @action(detail=True, methods=['post'])
    def set_default(self, request, pk=None):
        address = self.get_object()
        address.is_default = True
        address.save()
        return success_response('Default address set')


class CustomerAdminViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = CustomerProfile.objects.select_related('user').all()
    serializer_class = CustomerAdminSerializer
    permission_classes = [IsAdminUser]
    filter_backends = [DjangoFilterBackend, SearchFilter]
    search_fields = ['user__email', 'user__phone', 'first_name', 'last_name']
