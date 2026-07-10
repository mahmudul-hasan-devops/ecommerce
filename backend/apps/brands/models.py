from django.db import models
from django.utils.text import slugify
from apps.common.models import TimeStampedModel, SoftDeleteModel
from apps.common.managers import SoftDeleteManager


class Brand(TimeStampedModel, SoftDeleteModel):
    name = models.CharField(max_length=200, unique=True, db_index=True)
    slug = models.SlugField(max_length=200, unique=True, db_index=True)
    description = models.TextField(blank=True)
    logo = models.ImageField(upload_to='brands/', null=True, blank=True)
    country_of_origin = models.CharField(max_length=100, blank=True)
    website = models.URLField(blank=True)
    is_featured = models.BooleanField(default=False)
    status = models.BooleanField(default=True, db_index=True)
    display_order = models.IntegerField(default=0)

    objects = SoftDeleteManager()
    all_objects = models.Manager()

    class Meta:
        db_table = 'brands'
        ordering = ['display_order', 'name']

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.name)
            slug = base
            n = 1
            while Brand.all_objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug = f"{base}-{n}"
                n += 1
            self.slug = slug
        super().save(*args, **kwargs)
