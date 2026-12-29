from django.db import models
from django.utils.text import slugify


class NewsItem(models.Model):
    title = models.CharField(max_length=180)
    slug = models.SlugField(unique=True, blank=True)
    summary = models.CharField(max_length=260, blank=True)
    body = models.TextField(blank=True)
    cover = models.ImageField(upload_to="news/", blank=True, null=True)
    published_at = models.DateTimeField()
    is_published = models.BooleanField(default=True)

    class Meta:
        ordering = ["-published_at"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title, allow_unicode=True)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


class NewsImage(models.Model):
    news = models.ForeignKey(NewsItem, on_delete=models.CASCADE, related_name="gallery")
    image = models.ImageField(upload_to="news/gallery/")
    caption = models.CharField(max_length=140, blank=True)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "id"]

    def __str__(self):
        return f"{self.news.title} - image {self.id}"
