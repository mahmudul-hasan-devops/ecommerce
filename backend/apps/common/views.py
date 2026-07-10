from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from django.db import connection
from django_redis import get_redis_connection


class HealthCheckView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        db_ok = True
        redis_ok = True
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
        except Exception:
            db_ok = False
        try:
            r = get_redis_connection('default')
            r.ping()
        except Exception:
            redis_ok = False

        status = 'healthy' if (db_ok and redis_ok) else 'degraded'
        return Response({
            'status': status,
            'database': 'ok' if db_ok else 'error',
            'redis': 'ok' if redis_ok else 'error',
        })


class LiveView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({'status': 'live'})


class ReadyView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({'status': 'ready'})
