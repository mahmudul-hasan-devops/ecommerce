from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.views import TokenRefreshView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError

from apps.common.response import success_response, error_response
from apps.users.models import User
from .serializers import (
    RegisterSerializer, LoginSerializer, ChangePasswordSerializer,
    ForgotPasswordSerializer, VerifyOTPSerializer, ResetPasswordSerializer,
)
from .services import (
    get_tokens_for_user, create_otp, verify_otp, send_otp_email,
    create_password_reset_token, log_login_attempt, log_audit, get_client_ip,
)
from .models import PasswordResetToken


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        otp = create_otp(user.email, 'email_verify', user=user)
        send_otp_email(user.email, otp.code, 'Email verification')

        tokens = get_tokens_for_user(user)
        log_audit(user, 'register', 'auth', 'User registered', ip=get_client_ip(request))

        return success_response(
            message='Registration successful. Please verify your email.',
            data={
                'user': {
                    'id': user.id, 'email': user.email, 'phone': user.phone, 'role': user.role,
                },
                'tokens': tokens,
            },
            status_code=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        ip = get_client_ip(request)
        ua = request.META.get('HTTP_USER_AGENT', '')
        serializer = LoginSerializer(data=request.data)
        try:
            serializer.is_valid(raise_exception=True)
        except Exception:
            log_login_attempt(request.data.get('identifier', ''), ip, ua, False, 'invalid_credentials')
            raise

        user = serializer.validated_data['user']
        user.last_login_ip = ip
        user.save(update_fields=['last_login_ip'])
        tokens = get_tokens_for_user(user)
        log_login_attempt(user.email, ip, ua, True)
        log_audit(user, 'login', 'auth', 'User logged in', ip=ip)

        return success_response(
            message='Login successful',
            data={
                'user': {
                    'id': user.id, 'email': user.email, 'phone': user.phone, 'role': user.role,
                    'is_email_verified': user.is_email_verified,
                },
                'tokens': tokens,
            },
        )


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            refresh = request.data.get('refresh')
            if refresh:
                token = RefreshToken(refresh)
                token.blacklist()
        except TokenError:
            pass
        log_audit(request.user, 'logout', 'auth', 'User logged out', ip=get_client_ip(request))
        return success_response('Logged out successfully')


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        user = request.user
        user.set_password(serializer.validated_data['new_password'])
        user.save()
        log_audit(user, 'change_password', 'auth', 'Password changed', ip=get_client_ip(request))
        return success_response('Password changed successfully')


class ForgotPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email']
        user = User.objects.filter(email__iexact=email).first()
        if user:
            otp = create_otp(email, 'password_reset', user=user)
            send_otp_email(email, otp.code, 'Password reset')
        return success_response('If the email exists, an OTP has been sent.')


class VerifyOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = VerifyOTPSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        identifier = serializer.validated_data['identifier']
        code = serializer.validated_data['code']
        purpose = serializer.validated_data['purpose']

        otp, error = verify_otp(identifier, code, purpose)
        if error:
            return error_response(error, status_code=status.HTTP_400_BAD_REQUEST)

        data = {}
        if purpose == 'email_verify' and otp.user:
            otp.user.is_email_verified = True
            otp.user.save(update_fields=['is_email_verified'])
        elif purpose == 'phone_verify' and otp.user:
            otp.user.is_phone_verified = True
            otp.user.save(update_fields=['is_phone_verified'])
        elif purpose == 'password_reset' and otp.user:
            reset_token = create_password_reset_token(otp.user)
            data['reset_token'] = reset_token.token

        return success_response('OTP verified successfully', data=data)


class ResetPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ResetPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        token_value = serializer.validated_data['token']
        new_password = serializer.validated_data['new_password']

        token_obj = PasswordResetToken.objects.filter(token=token_value).first()
        if not token_obj or not token_obj.is_valid():
            return error_response('Invalid or expired token', status_code=status.HTTP_400_BAD_REQUEST)

        user = token_obj.user
        user.set_password(new_password)
        user.failed_login_attempts = 0
        user.locked_until = None
        user.save()
        token_obj.is_used = True
        token_obj.save(update_fields=['is_used'])
        log_audit(user, 'reset_password', 'auth', 'Password reset', ip=get_client_ip(request))

        return success_response('Password reset successful')


class ResendOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        identifier = request.data.get('identifier')
        purpose = request.data.get('purpose', 'email_verify')
        if not identifier:
            return error_response('Identifier required')
        user = User.objects.filter(email__iexact=identifier).first()
        otp = create_otp(identifier, purpose, user=user)
        send_otp_email(identifier, otp.code, purpose)
        return success_response('OTP resent')
