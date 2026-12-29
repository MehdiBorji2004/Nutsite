from django.core.files.storage import default_storage
from django.db.models import Count
from rest_framework import viewsets
from rest_framework.authentication import SessionAuthentication
from rest_framework.exceptions import ValidationError
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.permissions import IsAdminUser

from core.throttling import AdminUploadThrottleMixin
from .models import NewsImage, NewsItem
from .serializers import NewsImageSerializer, NewsItemSerializer


class NewsItemViewSet(AdminUploadThrottleMixin, viewsets.ModelViewSet):
    """Staff-only CRUD API for website news and articles."""

    throttle_scope = "admin_api"

    serializer_class = NewsItemSerializer
    authentication_classes = (SessionAuthentication,)
    permission_classes = (IsAdminUser,)
    filter_backends = (SearchFilter, OrderingFilter)
    search_fields = ("title", "summary", "body")
    ordering_fields = ("published_at", "title", "is_published")
    ordering = ("-published_at",)

    def get_queryset(self):
        queryset = NewsItem.objects.prefetch_related("gallery").annotate(
            gallery_count=Count("gallery", distinct=True)
        )
        raw_status = self.request.query_params.get("is_published")
        if raw_status is not None:
            normalized = raw_status.lower()
            if normalized not in ("true", "false"):
                raise ValidationError(
                    {"is_published": "مقدار باید true یا false باشد."}
                )
            queryset = queryset.filter(is_published=(normalized == "true"))
        return queryset

    def perform_destroy(self, instance):
        cover_name = instance.cover.name if instance.cover else None
        gallery_names = list(instance.gallery.values_list("image", flat=True))
        cover_storage = instance.cover.storage if instance.cover else None

        instance.delete()

        if cover_storage and cover_name:
            cover_storage.delete(cover_name)

        for image_name in gallery_names:
            default_storage.delete(image_name)


class NewsImageViewSet(AdminUploadThrottleMixin, viewsets.ModelViewSet):
    """Staff-only API for adding, editing and deleting news gallery images."""

    throttle_scope = "admin_api"

    serializer_class = NewsImageSerializer
    authentication_classes = (SessionAuthentication,)
    permission_classes = (IsAdminUser,)
    filter_backends = (OrderingFilter,)
    ordering_fields = ("sort_order", "id")
    ordering = ("sort_order", "id")

    def get_queryset(self):
        queryset = NewsImage.objects.select_related("news")
        raw_news_id = self.request.query_params.get("news")
        if raw_news_id is not None:
            try:
                news_id = int(raw_news_id)
            except (TypeError, ValueError):
                raise ValidationError({"news": "شناسه خبر معتبر نیست."})
            queryset = queryset.filter(news_id=news_id)
        return queryset

    def perform_create(self, serializer):
        news_item = serializer.validated_data["news"]
        if news_item.gallery.count() >= 10:
            raise ValidationError({"image": "حداکثر ۱۰ تصویر برای گالری هر خبر مجاز است."})
        serializer.save()

    def perform_update(self, serializer):
        instance = serializer.instance
        old_image_name = instance.image.name if instance and instance.image else None
        updated = serializer.save()
        if old_image_name and "image" in serializer.validated_data:
            if old_image_name != updated.image.name:
                default_storage.delete(old_image_name)

    def perform_destroy(self, instance):
        image_name = instance.image.name if instance.image else None
        instance.delete()
        if image_name:
            default_storage.delete(image_name)
