from django.db import transaction
from django.utils import timezone
from .models import Inventory, InventoryLog


@transaction.atomic
def adjust_stock(product, quantity_change, transaction_type='adjustment',
                 reason='', reference_id='', user=None):
    inventory, _ = Inventory.objects.select_for_update().get_or_create(product=product)
    previous = inventory.quantity
    inventory.quantity = max(0, inventory.quantity + quantity_change)
    if quantity_change > 0 and transaction_type == 'purchase':
        inventory.last_restocked_at = timezone.now()
    inventory.save()

    InventoryLog.objects.create(
        product=product,
        transaction_type=transaction_type,
        quantity_change=quantity_change,
        previous_stock=previous,
        new_stock=inventory.quantity,
        reason=reason,
        reference_id=reference_id,
        user=user,
    )
    return inventory


@transaction.atomic
def reserve_stock(product, quantity, reference_id='', user=None):
    inventory = Inventory.objects.select_for_update().get(product=product)
    inventory.reserve(quantity)
    InventoryLog.objects.create(
        product=product,
        transaction_type='reservation',
        quantity_change=-quantity,
        previous_stock=inventory.quantity,
        new_stock=inventory.quantity,
        reason='Stock reserved for order',
        reference_id=reference_id,
        user=user,
    )
    return inventory


@transaction.atomic
def release_stock(product, quantity, reference_id='', user=None):
    inventory = Inventory.objects.select_for_update().get(product=product)
    inventory.release(quantity)
    InventoryLog.objects.create(
        product=product,
        transaction_type='release',
        quantity_change=quantity,
        previous_stock=inventory.quantity,
        new_stock=inventory.quantity,
        reason='Reservation released',
        reference_id=reference_id,
        user=user,
    )
    return inventory


@transaction.atomic
def commit_sale(product, quantity, reference_id='', user=None):
    inventory = Inventory.objects.select_for_update().get(product=product)
    previous = inventory.quantity
    inventory.commit_sale(quantity)
    InventoryLog.objects.create(
        product=product,
        transaction_type='sale',
        quantity_change=-quantity,
        previous_stock=previous,
        new_stock=inventory.quantity,
        reason='Sale committed',
        reference_id=reference_id,
        user=user,
    )
    return inventory
