from django.db import models
from apps.common.models import TimeStampedModel


class VisitorLog(TimeStampedModel):
    ip_address = models.GenericIPAddressField()
    user_agent = models.TextField(blank=True)
    path = models.CharField(max_length=500)
    referrer = models.CharField(max_length=500, blank=True)
    user = models.ForeignKey('users.User', on_delete=models.SET_NULL, null=True, blank=True)

    class Meta:
        db_table = 'visitor_logs'
        ordering = ['-created_at']


class SearchLog(TimeStampedModel):
    query = models.CharField(max_length=500, db_index=True)
    result_count = models.PositiveIntegerField(default=0)
    user = models.ForeignKey('users.User', on_delete=models.SET_NULL, null=True, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)

    class Meta:
        db_table = 'search_logs'
        ordering = ['-created_at']


class ProductView(TimeStampedModel):
    product = models.ForeignKey('products.Product', on_delete=models.CASCADE, related_name='view_logs')
    user = models.ForeignKey('users.User', on_delete=models.SET_NULL, null=True, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)

    class Meta:
        db_table = 'product_views'
        ordering = ['-created_at']
