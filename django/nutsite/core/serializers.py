from PIL import Image, UnidentifiedImageError
from rest_framework import serializers

from .models import ContactMessage, FactoryImage, SiteSetting
from .security import sanitize_map_embed

MAX_IMAGE_SIZE = 3 * 1024 * 1024


def validate_uploaded_image(value):
    if value.size > MAX_IMAGE_SIZE:
        raise serializers.ValidationError("حجم تصویر باید حداکثر ۳ مگابایت باشد.")
    try:
        image = Image.open(value)
        image.verify()
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError):
        raise serializers.ValidationError("فایل بارگذاری‌شده تصویر معتبر نیست.")
    finally:
        if hasattr(value, "seek"):
            value.seek(0)
    return value



class ContactMessageSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source="full_name", read_only=True)
    date = serializers.DateTimeField(source="created_at", read_only=True)

    class Meta:
        model = ContactMessage
        fields = (
            "id",
            "name",
            "phone",
            "message",
            "date",
            "is_read",
        )
        read_only_fields = ("id", "name", "phone", "message", "date")

    def validate_is_read(self, value):
        if not isinstance(value, bool):
            raise serializers.ValidationError("وضعیت خوانده‌شدن باید مقدار بولی باشد.")
        return value



class FactoryImageSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = FactoryImage
        fields = ("id", "title", "image", "image_url", "is_active", "sort_order", "orientation", "created_at")
        read_only_fields = ("id", "image_url", "orientation", "created_at")

    def validate_image(self, value):
        return validate_uploaded_image(value)

    def get_image_url(self, obj):
        request = self.context.get("request")
        if not obj.image:
            return ""
        url = obj.image.url
        return request.build_absolute_uri(url) if request else url


class SiteSettingSerializer(serializers.ModelSerializer):
    logo_url = serializers.SerializerMethodField()

    class Meta:
        model = SiteSetting
        fields = ("id", "brand_name", "tagline", "logo", "logo_url", "about_short", "phone_1", "phone_2", "address", "map_embed", "instagram", "updated_at")
        read_only_fields = ("id", "logo_url", "updated_at")

    def validate_logo(self, value):
        if value:
            return validate_uploaded_image(value)
        return value

    def validate_map_embed(self, value):
        if not value:
            return ""
        sanitized = sanitize_map_embed(value)
        if not sanitized:
            raise serializers.ValidationError(
                "فقط کد iframe معتبر Google Maps با اتصال HTTPS مجاز است."
            )
        return sanitized

    def get_logo_url(self, obj):
        request = self.context.get("request")
        if not obj.logo:
            return ""
        url = obj.logo.url
        return request.build_absolute_uri(url) if request else url
