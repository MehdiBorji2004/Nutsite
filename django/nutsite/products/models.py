from django.db import models
from django.utils.text import slugify


class Category(models.Model):
    COLOR_CHOICES = (
        ("sand", "Sand"),
        ("peach", "Peach"),
        ("olive", "Olive"),
        ("rose", "Rose"),
    )

    name = models.CharField(max_length=120)
    slug = models.SlugField(unique=True, blank=True, allow_unicode=True)
    description = models.CharField(max_length=500, blank=True)
    is_active = models.BooleanField(default=True)
    color = models.CharField(max_length=10, choices=COLOR_CHOICES, default="sand")
    image = models.ImageField(upload_to="categories/", blank=True, null=True)

    class Meta:
        verbose_name = "Category"
        verbose_name_plural = "Categories"
        ordering = ["name"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name, allow_unicode=True)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Product(models.Model):
    category = models.ForeignKey(
        Category, on_delete=models.CASCADE, related_name="products"
    )
    name = models.CharField(max_length=140)
    slug = models.SlugField(unique=True, blank=True, allow_unicode=True)
    short_desc = models.CharField(max_length=220, blank=True)
    full_desc = models.TextField(blank=True)
    image = models.ImageField(upload_to="products/")
    is_featured = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name, allow_unicode=True)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name
