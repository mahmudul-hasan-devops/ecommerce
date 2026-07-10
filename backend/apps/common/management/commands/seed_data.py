from decimal import Decimal
from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta

from apps.users.models import User
from apps.categories.models import Category
from apps.brands.models import Brand
from apps.products.models import Product, ProductImage
from apps.inventory.models import Inventory
from apps.shipping.models import ShippingZone, ShippingMethod
from apps.coupons.models import Coupon
from apps.settings.models import CompanyInfo
from apps.cms.models import HomepageSection
from apps.seo.models import SEOSetting


class Command(BaseCommand):
    help = 'Seed initial data for development'

    def handle(self, *args, **options):
        self.stdout.write('Seeding initial data...')

        # Superuser
        if not User.objects.filter(email='admin@example.com').exists():
            User.objects.create_superuser(
                email='admin@example.com',
                password='Admin@12345',
                phone='+8801700000001',
                role='admin',
            )
            self.stdout.write(self.style.SUCCESS('Admin created: admin@example.com / Admin@12345'))

        # Customer demo user
        if not User.objects.filter(email='customer@example.com').exists():
            user = User.objects.create_user(
                email='customer@example.com',
                password='Customer@12345',
                phone='+8801700000002',
                role='customer',
                is_email_verified=True,
            )
            self.stdout.write(self.style.SUCCESS(f'Customer created: {user.email} / Customer@12345'))

        # Categories
        cat_electronics, _ = Category.objects.get_or_create(name='Electronics', defaults={'is_featured': True})
        cat_phones, _ = Category.objects.get_or_create(name='Smartphones', parent=cat_electronics)
        cat_laptops, _ = Category.objects.get_or_create(name='Laptops', parent=cat_electronics)
        cat_fashion, _ = Category.objects.get_or_create(name='Fashion', defaults={'is_featured': True})

        # Brands
        brand_apple, _ = Brand.objects.get_or_create(name='Apple', defaults={'is_featured': True})
        brand_samsung, _ = Brand.objects.get_or_create(name='Samsung', defaults={'is_featured': True})
        brand_dell, _ = Brand.objects.get_or_create(name='Dell')

        # Products
        p1, created = Product.objects.get_or_create(
            name='iPhone 15 Pro',
            defaults=dict(
                category=cat_phones, brand=brand_apple,
                price=Decimal('120000.00'), discount_price=Decimal('115000.00'),
                short_description='Latest iPhone with A17 Pro chip',
                description='Full-featured smartphone with pro camera system.',
                status='published', is_featured=True, is_new_arrival=True,
            )
        )
        if created:
            Inventory.objects.filter(product=p1).update(quantity=50)

        p2, created = Product.objects.get_or_create(
            name='Samsung Galaxy S24 Ultra',
            defaults=dict(
                category=cat_phones, brand=brand_samsung,
                price=Decimal('130000.00'), discount_price=Decimal('120000.00'),
                short_description='Flagship Samsung phone with S Pen',
                description='Premium Android smartphone.',
                status='published', is_featured=True, is_best_seller=True,
            )
        )
        if created:
            Inventory.objects.filter(product=p2).update(quantity=40)

        p3, created = Product.objects.get_or_create(
            name='Dell XPS 15',
            defaults=dict(
                category=cat_laptops, brand=brand_dell,
                price=Decimal('180000.00'),
                short_description='High-performance ultrabook',
                description='Powerful laptop for professionals.',
                status='published', is_new_arrival=True,
            )
        )
        if created:
            Inventory.objects.filter(product=p3).update(quantity=25)

        # Shipping Zone & Methods
        zone, _ = ShippingZone.objects.get_or_create(name='Bangladesh', defaults={'countries': ['BD']})
        ShippingMethod.objects.get_or_create(
            zone=zone, name='Standard Delivery',
            defaults=dict(base_cost=Decimal('80.00'), per_kg_cost=Decimal('20.00'),
                          free_shipping_threshold=Decimal('5000.00'),
                          estimated_days_min=3, estimated_days_max=7),
        )
        ShippingMethod.objects.get_or_create(
            zone=zone, name='Express Delivery',
            defaults=dict(base_cost=Decimal('150.00'), per_kg_cost=Decimal('30.00'),
                          estimated_days_min=1, estimated_days_max=2),
        )

        # Coupon
        Coupon.objects.get_or_create(
            code='WELCOME10',
            defaults=dict(
                name='Welcome 10% Off',
                discount_type='percentage',
                discount_value=Decimal('10.00'),
                minimum_order=Decimal('500.00'),
                maximum_discount=Decimal('2000.00'),
                usage_limit=1000,
                usage_limit_per_user=1,
                expiry_date=timezone.now() + timedelta(days=90),
                is_active=True,
            ),
        )

        # Company Info
        CompanyInfo.objects.get_or_create(
            pk=1,
            defaults=dict(company_name='Enterprise E-Commerce', company_email='support@example.com'),
        )

        # SEO
        SEOSetting.objects.get_or_create(
            pk=1,
            defaults=dict(site_name='Enterprise E-Commerce'),
        )

        # Homepage Sections
        default_sections = [
            ('hero', 'Welcome to our Store', 'Best deals every day', 1),
            ('featured_categories', 'Shop by Category', '', 2),
            ('featured_products', 'Featured Products', '', 3),
            ('new_arrivals', 'New Arrivals', '', 4),
            ('best_sellers', 'Best Sellers', '', 5),
            ('newsletter', 'Subscribe to our newsletter', '', 6),
        ]
        for stype, title, subtitle, order in default_sections:
            HomepageSection.objects.get_or_create(
                section_type=stype,
                defaults=dict(title=title, subtitle=subtitle, display_order=order, is_enabled=True),
            )

        self.stdout.write(self.style.SUCCESS('Seed complete!'))
