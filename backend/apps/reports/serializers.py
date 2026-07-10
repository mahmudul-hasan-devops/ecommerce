from rest_framework import serializers
from .models import ExportJob


class ExportJobSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExportJob
        fields = ['id', 'report_type', 'format', 'filters', 'status', 'file', 'error_message', 'completed_at', 'created_at']
        read_only_fields = ['id', 'status', 'file', 'error_message', 'completed_at', 'created_at']


class CreateExportSerializer(serializers.Serializer):
    report_type = serializers.ChoiceField(choices=['orders', 'products', 'customers', 'sales'])
    format = serializers.ChoiceField(choices=['csv', 'xlsx', 'pdf'], default='csv')
    filters = serializers.DictField(required=False)
