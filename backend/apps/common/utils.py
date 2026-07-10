import uuid
import random
import string
from django.utils.text import slugify as django_slugify


def generate_uuid():
    return str(uuid.uuid4())


def generate_order_number(prefix='ORD'):
    ts = ''.join(random.choices(string.digits, k=10))
    return f"{prefix}-{ts}"


def generate_invoice_number(prefix='INV'):
    ts = ''.join(random.choices(string.digits, k=10))
    return f"{prefix}-{ts}"


def generate_sku(category_code='GEN', brand_code='NB', product_id=0, variant_id=0):
    return f"{category_code[:3].upper()}-{brand_code[:3].upper()}-{product_id:06d}-{variant_id:04d}"


def generate_otp(length=6):
    return ''.join(random.choices(string.digits, k=length))


def generate_coupon_code(length=8):
    return ''.join(random.choices(string.ascii_uppercase + string.digits, k=length))


def unique_slug(instance, value, slug_field='slug'):
    base_slug = django_slugify(value)[:200]
    ModelClass = instance.__class__
    slug = base_slug
    n = 1
    while ModelClass.objects.filter(**{slug_field: slug}).exclude(pk=instance.pk).exists():
        slug = f"{base_slug}-{n}"
        n += 1
    return slug
