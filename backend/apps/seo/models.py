from django.db import models
from apps.common.models import TimeStampedModel


class SEOSetting(TimeStampedModel):
    site_name = models.CharField(max_length=255, default='Enterprise E-Commerce')
    default_meta_title = models.CharField(max_length=255, blank=True)
    default_meta_description = models.TextField(blank=True)
    default_meta_keywords = models.CharField(max_length=500, blank=True)
    google_analytics_id = models.CharField(max_length=100, blank=True)
    google_tag_manager_id = models.CharField(max_length=100, blank=True)
    facebook_pixel_id = models.CharField(max_length=100, blank=True)
    robots_txt = models.TextField(blank=True, default="User-agent: *\nAllow: /\n")

    class Meta:
        db_table = 'seo_settings'


class Redirect(TimeStampedModel):
    from_url = models.CharField(max_length=500, unique=True, db_index=True)
    to_url = models.CharField(max_length=500)
    status_code = models.PositiveSmallIntegerField(default=301)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'seo_redirects'
