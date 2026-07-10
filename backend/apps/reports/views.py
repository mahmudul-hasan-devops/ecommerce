from rest_framework import viewsets, status
from rest_framework.views import APIView
from rest_framework.response import Response
from apps.common.permissions import IsAdminUser
from apps.common.response import success_response
from .models import ExportJob
from .serializers import ExportJobSerializer, CreateExportSerializer


class ExportJobViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ExportJobSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        return ExportJob.objects.filter(user=self.request.user)


class CreateExportView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request):
        serializer = CreateExportSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        job = ExportJob.objects.create(
            user=request.user,
            report_type=serializer.validated_data['report_type'],
            format=serializer.validated_data['format'],
            filters=serializer.validated_data.get('filters', {}),
        )
        try:
            from .tasks import process_export_job
            process_export_job.delay(job.id)
        except Exception:
            pass
        return success_response(
            'Export queued',
            data=ExportJobSerializer(job).data,
            status_code=status.HTTP_201_CREATED,
        )
