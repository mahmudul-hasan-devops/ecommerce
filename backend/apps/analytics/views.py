from rest_framework.views import APIView
from rest_framework.response import Response

from apps.common.permissions import IsAdminUser
from apps.common.response import success_response
from .services import (
    get_dashboard_kpis, get_sales_trend,
    get_top_products, get_top_customers, get_revenue_by_gateway,
)


class DashboardKPIView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        return success_response('Dashboard KPIs', data=get_dashboard_kpis())


class SalesTrendView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        days = int(request.query_params.get('days', 30))
        return success_response('Sales trend', data=get_sales_trend(days=days))


class TopProductsView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        limit = int(request.query_params.get('limit', 10))
        return success_response('Top products', data=get_top_products(limit=limit))


class TopCustomersView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        limit = int(request.query_params.get('limit', 10))
        return success_response('Top customers', data=get_top_customers(limit=limit))


class RevenueByGatewayView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        return success_response('Revenue by gateway', data=get_revenue_by_gateway())
