from rest_framework import serializers
from .models import User, UserSession, AuditLog


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id', 'email', 'phone', 'role',
            'is_active', 'is_email_verified', 'is_phone_verified',
            'last_login', 'created_at',
        ]
        read_only_fields = ['id', 'role', 'is_active', 'last_login', 'created_at']


class UserAdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id', 'email', 'phone', 'role', 'is_active',
            'is_email_verified', 'is_phone_verified',
            'failed_login_attempts', 'locked_until',
            'last_login', 'last_login_ip', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'last_login', 'last_login_ip']


class UserSessionSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserSession
        fields = ['id', 'ip_address', 'user_agent', 'device_info', 'is_active', 'last_activity', 'created_at']


class AuditLogSerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source='user.email', read_only=True)

    class Meta:
        model = AuditLog
        fields = ['id', 'user', 'user_email', 'action', 'module', 'object_type',
                  'object_id', 'description', 'ip_address', 'metadata', 'created_at']
