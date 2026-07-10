import re
from django.core.exceptions import ValidationError


def validate_phone(value):
    pattern = r'^\+?[0-9]{10,15}$'
    if not re.match(pattern, value):
        raise ValidationError('Enter a valid phone number.')


def validate_strong_password(value):
    if len(value) < 8:
        raise ValidationError('Password must be at least 8 characters.')
    if not re.search(r'[A-Z]', value):
        raise ValidationError('Password must contain an uppercase letter.')
    if not re.search(r'[a-z]', value):
        raise ValidationError('Password must contain a lowercase letter.')
    if not re.search(r'\d', value):
        raise ValidationError('Password must contain a digit.')
    if not re.search(r'[!@#$%^&*(),.?":{}|<>_\-+=\[\]/\\;\']', value):
        raise ValidationError('Password must contain a special character.')
