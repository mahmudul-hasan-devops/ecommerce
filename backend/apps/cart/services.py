from django.db import transaction
from .models import Cart, CartItem


def get_or_create_cart_for_user(user):
    cart = Cart.objects.filter(customer=user, is_active=True).first()
    if not cart:
        cart = Cart.objects.create(customer=user)
    return cart


def get_or_create_cart_for_session(session_key):
    cart = Cart.objects.filter(session_key=session_key, customer__isnull=True, is_active=True).first()
    if not cart:
        cart = Cart.objects.create(session_key=session_key)
    return cart


@transaction.atomic
def add_item_to_cart(cart, product, variant=None, quantity=1):
    item, created = CartItem.objects.get_or_create(
        cart=cart, product=product, variant=variant,
        defaults={'quantity': quantity}
    )
    if not created:
        item.quantity += quantity
        item.save()
    return item


@transaction.atomic
def merge_guest_cart_into_user_cart(session_key, user):
    guest = Cart.objects.filter(session_key=session_key, customer__isnull=True, is_active=True).first()
    if not guest:
        return get_or_create_cart_for_user(user)

    user_cart = get_or_create_cart_for_user(user)

    for gi in guest.items.all():
        existing = user_cart.items.filter(product=gi.product, variant=gi.variant).first()
        if existing:
            existing.quantity += gi.quantity
            existing.save()
        else:
            gi.cart = user_cart
            gi.save()
    guest.is_active = False
    guest.save(update_fields=['is_active'])
    return user_cart
