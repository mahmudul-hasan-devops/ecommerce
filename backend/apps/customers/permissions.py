from rest_framework.permissions import BasePermission


class IsOwnAddress(BasePermission):
    def has_object_permission(self, request, view, obj):
        return obj.customer.user == request.user
