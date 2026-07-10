from django.contrib import admin
from .models import SiteSetting, CompanyInfo


@admin.register(SiteSetting)
class SiteSettingAdmin(admin.ModelAdmin):
    list_display = ('key', 'is_public', 'updated_at')
    search_fields = ('key',)


@admin.register(CompanyInfo)
class CompanyInfoAdmin(admin.ModelAdmin):
    list_display = ('company_name', 'company_email', 'default_currency')
