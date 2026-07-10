from rest_framework import serializers
from .models import SEOSetting, Redirect


class SEOSettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = SEOSetting
        fields = [
            'id', 'site_name', 'default_meta_title', 'default_meta_description',
            'default_meta_keywords', 'google_analytics_id', 'google_tag_manager_id',
            'facebook_pixel_id', 'robots_txt',
        ]


class RedirectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Redirect
        fields = ['id', 'from_url', 'to_url', 'status_code', 'is_active']
