from django.http import HttpResponse
from rest_framework import viewsets
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny

from apps.common.permissions import IsAdminUser, ReadOnlyOrAdmin
from .models import SEOSetting, Redirect
from .serializers import SEOSettingSerializer, RedirectSerializer


class SEOSettingViewSet(viewsets.ModelViewSet):
    queryset = SEOSetting.objects.all()
    serializer_class = SEOSettingSerializer
    permission_classes = [ReadOnlyOrAdmin]


class RedirectViewSet(viewsets.ModelViewSet):
    queryset = Redirect.objects.all()
    serializer_class = RedirectSerializer
    permission_classes = [IsAdminUser]


class SitemapView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        from apps.products.models import Product
        from apps.categories.models import Category
        from apps.cms.models import Page, BlogPost

        urls = []
        base_url = request.build_absolute_uri('/').rstrip('/')

        for p in Product.objects.filter(status='published').only('slug', 'updated_at'):
            urls.append(f"{base_url}/products/{p.slug}")
        for c in Category.objects.filter(status=True).only('slug'):
            urls.append(f"{base_url}/categories/{c.slug}")
        for page in Page.objects.filter(status='published').only('slug'):
            urls.append(f"{base_url}/pages/{page.slug}")
        for post in BlogPost.objects.filter(status='published').only('slug'):
            urls.append(f"{base_url}/blog/{post.slug}")

        xml_parts = ['<?xml version="1.0" encoding="UTF-8"?>',
                     '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
        for u in urls:
            xml_parts.append(f"  <url><loc>{u}</loc></url>")
        xml_parts.append('</urlset>')
        return HttpResponse('\n'.join(xml_parts), content_type='application/xml')


class RobotsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        seo = SEOSetting.objects.first()
        content = seo.robots_txt if seo else "User-agent: *\nAllow: /\n"
        return HttpResponse(content, content_type='text/plain')
