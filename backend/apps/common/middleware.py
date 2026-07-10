import logging
import time

logger = logging.getLogger('apps.audit')


class AuditLogMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        start = time.time()
        response = self.get_response(request)
        duration = time.time() - start

        if request.path.startswith('/api/'):
            user = getattr(request, 'user', None)
            user_id = user.id if user and user.is_authenticated else 'anon'
            logger.info(
                f"{request.method} {request.path} user={user_id} "
                f"status={response.status_code} duration={duration:.3f}s"
            )
        return response
