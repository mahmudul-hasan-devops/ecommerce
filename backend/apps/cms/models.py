from django.db import models
from django.utils.text import slugify
from apps.common.models import TimeStampedModel, SoftDeleteModel
from apps.common.managers import SoftDeleteManager
from apps.categories.models import Category

class Page(TimeStampedModel, SoftDeleteModel):
    STATUS_CHOICES = (
        ('draft', 'Draft'),
        ('review', 'Review'),
        ('published', 'Published'),
        ('archived', 'Archived'),
    )

    title = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True, db_index=True)
    content = models.TextField()
    excerpt = models.CharField(max_length=500, blank=True)
    featured_image = models.ImageField(upload_to='cms/pages/', null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft')

    meta_title = models.CharField(max_length=255, blank=True)
    meta_description = models.TextField(blank=True)
    meta_keywords = models.CharField(max_length=500, blank=True)

    published_at = models.DateTimeField(null=True, blank=True)

    objects = SoftDeleteManager()
    all_objects = models.Manager()

    class Meta:
        db_table = 'cms_pages'
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
        super().save(*args, **kwargs)


class Banner(TimeStampedModel):
    TYPE_CHOICES = (
        ('homepage_slider', 'Homepage Slider'),
        ('promotional', 'Promotional'),
        ('category', 'Category'),
        ('brand', 'Brand'),
        ('popup', 'Popup'),
    )

    title = models.CharField(max_length=255)
    subtitle = models.CharField(max_length=500, blank=True)
    image = models.ImageField(upload_to='banners/')
    banner_type = models.CharField(max_length=30, choices=TYPE_CHOICES, default='homepage_slider')
    button_text = models.CharField(max_length=100, blank=True)
    link_url = models.URLField(blank=True)
    start_date = models.DateTimeField(null=True, blank=True)
    end_date = models.DateTimeField(null=True, blank=True)
    display_order = models.IntegerField(default=0)
    is_active = models.BooleanField(default=True, db_index=True)

    class Meta:
        db_table = 'banners'
        ordering = ['display_order', '-created_at']


class BlogCategory(TimeStampedModel):
    name = models.CharField(max_length=200)
    slug = models.SlugField(max_length=200, unique=True)

    class Meta:
        db_table = 'blog_categories'

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)


class BlogPost(TimeStampedModel, SoftDeleteModel):
    STATUS_CHOICES = (
        ('draft', 'Draft'),
        ('review', 'Review'),
        ('published', 'Published'),
        ('archived', 'Archived'),
    )

    title = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True, db_index=True)
    author = models.ForeignKey('users.User', on_delete=models.SET_NULL, null=True, related_name='blog_posts')
    category = models.ForeignKey(BlogCategory, on_delete=models.SET_NULL, null=True, blank=True, related_name='posts')
    excerpt = models.CharField(max_length=500, blank=True)
    content = models.TextField()
    featured_image = models.ImageField(upload_to='blog/', null=True, blank=True)
    tags = models.JSONField(default=list, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft', db_index=True)
    reading_time = models.PositiveIntegerField(default=5)
    view_count = models.PositiveIntegerField(default=0)

    meta_title = models.CharField(max_length=255, blank=True)
    meta_description = models.TextField(blank=True)

    published_at = models.DateTimeField(null=True, blank=True)

    objects = SoftDeleteManager()
    all_objects = models.Manager()

    class Meta:
        db_table = 'blog_posts'
        ordering = ['-published_at', '-created_at']

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
        super().save(*args, **kwargs)




class HomepageSection(TimeStampedModel):
    SECTION_CHOICES = (
        ('hero_banner', 'Hero Banner (Slider)'),
        ('promotional_banner', 'Promotional Banner'),
        ('custom_products', 'Custom Products by Category'),
        ('featured_categories', 'Featured Categories Grid'),
        ('new_arrivals', 'New Arrivals (Auto)'),
        ('best_sellers', 'Best Sellers (Auto)'),
    )
    
    section_type = models.CharField(max_length=50, choices=SECTION_CHOICES) 
    title = models.CharField(max_length=255, blank=True)
    subtitle = models.CharField(max_length=255, blank=True)
    is_enabled = models.BooleanField(default=True)
    display_order = models.PositiveIntegerField(default=0)
    
    # ২. স্ট্রিংয়ের বদলে সরাসরি Category ক্লাসটি বসিয়ে দিন
    selected_categories = models.ManyToManyField(Category, blank=True, related_name='homepage_sections')

    class Meta:
        ordering = ['display_order']

    def __str__(self):
        return f"{self.title or self.get_section_type_display()}"