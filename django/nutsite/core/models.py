from django.db import models
from PIL import Image


class FactoryImage(models.Model):
    title = models.CharField(max_length=120, blank=True)
    image = models.ImageField(upload_to="factory/")
    is_active = models.BooleanField(default=True)
    sort_order = models.PositiveIntegerField(default=0)

    ORIENTATION_CHOICES = (
        ("landscape", "Landscape"),
        ("portrait", "Portrait"),
        ("square", "Square"),
    )
    orientation = models.CharField(max_length=10, choices=ORIENTATION_CHOICES, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["sort_order", "-created_at"]

    def save(self, *args, **kwargs):
        image_changed = self._state.adding
        if not image_changed and self.pk:
            previous = type(self).objects.filter(pk=self.pk).values_list("image", flat=True).first()
            image_changed = bool(self.image) and str(self.image) != str(previous)

        super().save(*args, **kwargs)

        if self.image and (image_changed or not self.orientation):
            with self.image.open("rb") as image_file:
                with Image.open(image_file) as img:
                    w, h = img.size
            if w > h:
                self.orientation = "landscape"
            elif h > w:
                self.orientation = "portrait"
            else:
                self.orientation = "square"
            super().save(update_fields=["orientation"])

    def __str__(self):
        return self.title or f"Factory Image {self.id}"


class SiteSetting(models.Model):
    brand_name = models.CharField(max_length=120, default="خشکبار آقامحمدزاده")
    tagline = models.CharField(max_length=220, blank=True)
    logo = models.ImageField(upload_to="site/", blank=True, null=True)
    about_short = models.TextField(blank=True)

    phone_1 = models.CharField(max_length=20, blank=True)
    phone_2 = models.CharField(max_length=20, blank=True)
    address = models.TextField(blank=True)
    map_embed = models.TextField(blank=True)
    instagram = models.URLField(blank=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Site Setting"
        verbose_name_plural = "Site Settings"

    def __str__(self):
        return self.brand_name


class ContactMessage(models.Model):
    full_name = models.CharField(max_length=120)
    phone = models.CharField(max_length=20, blank=True)
    message = models.TextField()
    is_read = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.full_name} - {self.created_at:%Y-%m-%d}"
