from django.contrib import admin
from .models import VisitorLog, SearchLog, ProductView


@admin.register(SearchLog)
class SearchLogAdmin(admin.ModelAdmin):
    list_display = ('query', 'result_count', 'user', 'created_at')
    search_fields = ('query',)


admin.site.register(VisitorLog)
admin.site.register(ProductView)
