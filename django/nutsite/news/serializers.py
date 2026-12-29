from uuid import uuid4

from django.utils.text import slugify
from rest_framework import serializers

from .models import NewsImage, NewsItem


MAX_IMAGE_SIZE = 3 * 1024 * 1024


class NewsImageSerializer(serializers.ModelSerializer):
    image = serializers.ImageField(required=False, write_only=True)
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = NewsImage
        fields = ("id", "news", "image", "image_url", "caption", "sort_order")
        read_only_fields = ("id", "image_url")

    def get_image_url(self, obj):
        if not obj.image:
            return ""
        request = self.context.get("request")
        url = obj.image.url
        return request.build_absolute_uri(url) if request else url

    def validate_image(self, value):
        if value.size > MAX_IMAGE_SIZE:
            raise serializers.ValidationError("حجم هر تصویر باید حداکثر ۳ مگابایت باشد.")
        return value

    def validate(self, attrs):
        if self.instance is None and not attrs.get("image"):
            raise serializers.ValidationError({"image": "انتخاب تصویر الزامی است."})
        return attrs


class NewsItemSerializer(serializers.ModelSerializer):
    cover = serializers.ImageField(required=False, allow_null=True, write_only=True)
    cover_url = serializers.SerializerMethodField()
    gallery = NewsImageSerializer(many=True, read_only=True)
    gallery_count = serializers.IntegerField(read_only=True)
    remove_cover = serializers.BooleanField(write_only=True, required=False, default=False)

    class Meta:
        model = NewsItem
        fields = (
            "id",
            "title",
            "slug",
            "summary",
            "body",
            "cover",
            "cover_url",
            "published_at",
            "is_published",
            "gallery",
            "gallery_count",
            "remove_cover",
        )
        read_only_fields = ("id", "slug", "cover_url", "gallery", "gallery_count")

    def get_cover_url(self, obj):
        if not obj.cover:
            return ""
        request = self.context.get("request")
        url = obj.cover.url
        return request.build_absolute_uri(url) if request else url

    def validate_cover(self, value):
        if value and value.size > MAX_IMAGE_SIZE:
            raise serializers.ValidationError("حجم تصویر شاخص باید حداکثر ۳ مگابایت باشد.")
        return value

    def validate(self, attrs):
        if attrs.get("cover") and attrs.get("remove_cover"):
            raise serializers.ValidationError(
                {"cover": "برای تصویر شاخص، هم‌زمان بارگذاری و حذف امکان‌پذیر نیست."}
            )
        return attrs

    def create(self, validated_data):
        validated_data.pop("remove_cover", False)
        base_slug = slugify(validated_data["title"], allow_unicode=True) or f"news-{uuid4().hex[:8]}"
        slug = base_slug
        suffix = 2
        while NewsItem.objects.filter(slug=slug).exists():
            slug = f"{base_slug}-{suffix}"
            suffix += 1
        return NewsItem.objects.create(slug=slug, **validated_data)

    def update(self, instance, validated_data):
        remove_cover = validated_data.pop("remove_cover", False)
        new_cover = validated_data.get("cover")
        old_cover_name = instance.cover.name if instance.cover else None
        old_cover_storage = instance.cover.storage if instance.cover else None

        if remove_cover:
            instance.cover = None

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        instance.save()

        if old_cover_name and (remove_cover or new_cover) and old_cover_storage:
            old_cover_storage.delete(old_cover_name)

        return instance
