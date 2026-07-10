from django.contrib import admin
from .models import ExportJob


@admin.register(ExportJob)
class ExportJobAdmin(admin.ModelAdmin):
    list_display = ('user', 'report_type', 'format', 'status', 'completed_at', 'created_at')
    list_filter = ('report_type', 'status', 'format')
