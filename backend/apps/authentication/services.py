from datetime import timedelta
from django.utils import timezone
from django.conf import settings
from rest_framework_simplejwt.tokens import RefreshToken

from apps.common.utils import generate_otp, generate_uuid
from apps.common.tasks import send_email_task
from apps.users.models import User, LoginAttempt, AuditLog
from .models import OTPCode, PasswordResetToken


def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    refresh['role'] = user.role
    refresh['email'] = user.email
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }


def create_otp(identifier, purpose, user=None, expires_minutes=5):
    OTPCode.objects.filter(identifier=identifier, purpose=purpose, is_used=False).update(is_used=True)
    code = generate_otp(6)
    otp = OTPCode.objects.create(
        user=user,
        identifier=identifier,
        code=code,
        purpose=purpose,
        expires_at=timezone.now() + timedelta(minutes=expires_minutes),
    )
    return otp


def verify_otp(identifier, code, purpose):
    otp = OTPCode.objects.filter(
        identifier=identifier,
        purpose=purpose,
        is_used=False,
    ).order_by('-created_at').first()
    if not otp:
        return None, 'OTP not found'
    if not otp.is_valid():
        return None, 'OTP expired or invalid'
    if otp.code != code:
        otp.attempts += 1
        otp.save(update_fields=['attempts'])
        return None, 'Invalid OTP code'
    otp.is_used = True
    otp.save(update_fields=['is_used'])
    return otp, None


def send_otp_email(email, code, purpose):
    subject = f'Your verification code'
    message = f'Your OTP code is: {code}\n\nIt will expire in 5 minutes.\nPurpose: {purpose}'
    send_email_task.delay(subject, message, [email])


def create_password_reset_token(user, expires_minutes=30):
    PasswordResetToken.objects.filter(user=user, is_used=False).update(is_used=True)
    token = generate_uuid()
    return PasswordResetToken.objects.create(
        user=user,
        token=token,
        expires_at=timezone.now() + timedelta(minutes=expires_minutes),
    )


def log_login_attempt(email, ip, user_agent, success, reason=''):
    LoginAttempt.objects.create(
        email=email,
        ip_address=ip,
        user_agent=user_agent or '',
        success=success,
        failure_reason=reason,
    )


def log_audit(user, action, module, description='', ip=None, metadata=None):
    AuditLog.objects.create(
        user=user,
        action=action,
        module=module,
        description=description,
        ip_address=ip,
        metadata=metadata or {},
    )


def get_client_ip(request):
    x_forwarded = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded:
        return x_forwarded.split(',')[0].strip()
    return request.META.get('REMOTE_ADDR')
