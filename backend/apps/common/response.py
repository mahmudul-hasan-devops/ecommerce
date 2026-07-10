from rest_framework.response import Response
from rest_framework import status as http_status


def success_response(message='Success', data=None, status_code=http_status.HTTP_200_OK):
    return Response({
        'success': True,
        'message': message,
        'data': data or {},
    }, status=status_code)


def error_response(message='Error', errors=None, status_code=http_status.HTTP_400_BAD_REQUEST):
    return Response({
        'success': False,
        'message': message,
        'errors': errors or {},
    }, status=status_code)
