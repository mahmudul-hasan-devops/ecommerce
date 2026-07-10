from django.contrib import admin
from .models import SEOSetting, Redirect


@admin.register(SEOSetting)
class SEOSettingAdmin(admin.ModelAdmin):
    list_display = ('site_name',)


@admin.register(Redirect)
class RedirectAdmin(admin.ModelAdmin):
    list_display = ('from_url', 'to_url', 'status_code', 'is_active')
    search_fields = ('from_url', 'to_url')
