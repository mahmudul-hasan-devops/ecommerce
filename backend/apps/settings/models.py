from django.db import models
from apps.common.models import TimeStampedModel


class SiteSetting(TimeStampedModel):
    key = models.CharField(max_length=100, unique=True, db_index=True)
    value = models.JSONField(default=dict, blank=True)
    description = models.TextField(blank=True)
    is_public = models.BooleanField(default=False)

    class Meta:
        db_table = 'site_settings'


class CompanyInfo(TimeStampedModel):
    company_name = models.CharField(max_length=255, default='Enterprise E-Commerce')
    company_email = models.EmailField(default='support@example.com')
    support_phone = models.CharField(max_length=20, blank=True)
    address = models.TextField(blank=True)
    logo = models.ImageField(upload_to='settings/', null=True, blank=True)
    favicon = models.ImageField(upload_to='settings/', null=True, blank=True)
    default_currency = models.CharField(max_length=10, default='BDT')
    default_language = models.CharField(max_length=10, default='en')
    facebook_url = models.URLField(blank=True)
    twitter_url = models.URLField(blank=True)
    instagram_url = models.URLField(blank=True)
    linkedin_url = models.URLField(blank=True)
    youtube_url = models.URLField(blank=True)
    tax_rate = models.DecimalField(max_digits=5, decimal_places=2, default=0.05)

    class Meta:
        db_table = 'company_info'

    def __str__(self):
        return self.company_name
