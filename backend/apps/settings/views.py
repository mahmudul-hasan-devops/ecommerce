from rest_framework import viewsets
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny

from apps.common.permissions import IsAdminUser
from apps.common.response import success_response
from .models import SiteSetting, CompanyInfo
from .serializers import SiteSettingSerializer, CompanyInfoSerializer


class SiteSettingViewSet(viewsets.ModelViewSet):
    queryset = SiteSetting.objects.all()
    serializer_class = SiteSettingSerializer
    permission_classes = [IsAdminUser]


class PublicSettingsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        settings_qs = SiteSetting.objects.filter(is_public=True)
        data = {s.key: s.value for s in settings_qs}
        company = CompanyInfo.objects.first()
        if company:
            data['company'] = CompanyInfoSerializer(company, context={'request': request}).data
        return success_response('Public settings', data=data)


class CompanyInfoView(APIView):
    def get_permissions(self):
        if self.request.method == 'GET':
            return [AllowAny()]
        return [IsAdminUser()]

    def get(self, request):
        company, _ = CompanyInfo.objects.get_or_create(pk=1)
        return success_response('Company info', data=CompanyInfoSerializer(company, context={'request': request}).data)

    def patch(self, request):
        company, _ = CompanyInfo.objects.get_or_create(pk=1)
        serializer = CompanyInfoSerializer(company, data=request.data, partial=True, context={'request': request})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return success_response('Company info updated', data=serializer.data)
