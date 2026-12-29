from uuid import uuid4

from django.utils.text import slugify
from rest_framework import serializers

from .models import Category, Product

MAX_IMAGE_SIZE = 3 * 1024 * 1024


def unique_slug(model, value, instance=None, fallback="item"):
    base = slugify(value, allow_unicode=True) or f"{fallback}-{uuid4().hex[:8]}"
    candidate = base
    suffix = 2
    queryset = model.objects.all()
    if instance is not None:
        queryset = queryset.exclude(pk=instance.pk)
    while queryset.filter(slug=candidate).exists():
        candidate = f"{base}-{suffix}"
        suffix += 1
    return candidate


class CategorySerializer(serializers.ModelSerializer):
    slug = serializers.CharField(required=False, allow_blank=True, max_length=100)
    image = serializers.ImageField(required=False, allow_null=True, write_only=True)
    image_url = serializers.SerializerMethodField()
    products_count = serializers.IntegerField(read_only=True)
    remove_image = serializers.BooleanField(write_only=True, required=False, default=False)
    is_active = serializers.BooleanField(required=False)
    color = serializers.ChoiceField(choices=Category.COLOR_CHOICES, required=False)

    class Meta:
        model = Category
        fields = ("id", "name", "slug", "description", "is_active", "color", "image", "image_url", "products_count", "remove_image")
        read_only_fields = ("id", "image_url", "products_count")

    def get_image_url(self, obj):
        if not obj.image:
            return ""
        request = self.context.get("request")
        return request.build_absolute_uri(obj.image.url) if request else obj.image.url

    def validate_image(self, value):
        if value and value.size > MAX_IMAGE_SIZE:
            raise serializers.ValidationError("حجم تصویر دسته‌بندی باید حداکثر ۳ مگابایت باشد.")
        return value

    def validate(self, attrs):
        if attrs.get("image") and attrs.get("remove_image"):
            raise serializers.ValidationError({"image": "بارگذاری و حذف تصویر به‌صورت هم‌زمان امکان‌پذیر نیست."})
        return attrs

    def create(self, validated_data):
        validated_data.pop("remove_image", False)
        validated_data["slug"] = unique_slug(Category, validated_data.get("slug") or validated_data["name"], fallback="category")
        return super().create(validated_data)

    def update(self, instance, validated_data):
        remove_image = validated_data.pop("remove_image", False)
        if "slug" in validated_data:
            requested_slug = validated_data["slug"].strip() or validated_data.get("name", instance.name)
            validated_data["slug"] = unique_slug(Category, requested_slug, instance=instance, fallback="category")
        old_image = instance.image.name if instance.image else None
        old_storage = instance.image.storage if instance.image else None
        if remove_image:
            instance.image = None
        updated = super().update(instance, validated_data)
        if old_image and old_storage and (remove_image or "image" in validated_data):
            if remove_image or old_image != updated.image.name:
                old_storage.delete(old_image)
        return updated


class ProductSerializer(serializers.ModelSerializer):
    category = serializers.PrimaryKeyRelatedField(queryset=Category.objects.all())
    image = serializers.ImageField(required=False, write_only=True)
    image_url = serializers.SerializerMethodField()
    is_active = serializers.BooleanField(required=False)
    is_featured = serializers.BooleanField(required=False)

    class Meta:
        model = Product
        fields = ("id", "category", "name", "slug", "short_desc", "full_desc", "image", "image_url", "is_featured", "is_active", "created_at")
        read_only_fields = ("id", "slug", "image_url", "created_at")

    def get_image_url(self, obj):
        if not obj.image:
            return ""
        request = self.context.get("request")
        return request.build_absolute_uri(obj.image.url) if request else obj.image.url

    def validate_image(self, value):
        if value and value.size > MAX_IMAGE_SIZE:
            raise serializers.ValidationError("حجم تصویر محصول باید حداکثر ۳ مگابایت باشد.")
        return value

    def validate(self, attrs):
        if self.instance is None and not attrs.get("image"):
            raise serializers.ValidationError({"image": "بارگذاری تصویر محصول الزامی است."})
        return attrs

    def create(self, validated_data):
        validated_data["slug"] = unique_slug(Product, validated_data["name"], fallback="product")
        return super().create(validated_data)

    def update(self, instance, validated_data):
        old_image = instance.image.name if instance.image else None
        old_storage = instance.image.storage if instance.image else None
        updated = super().update(instance, validated_data)
        if old_image and "image" in validated_data and old_image != updated.image.name and old_storage:
            old_storage.delete(old_image)
        return updated
