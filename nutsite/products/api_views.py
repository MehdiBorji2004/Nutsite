from django.core.files.storage import default_storage
from django.db.models import Count
from rest_framework import viewsets
from rest_framework.authentication import SessionAuthentication
from rest_framework.exceptions import ValidationError
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.permissions import IsAdminUser

from core.throttling import AdminUploadThrottleMixin
from .models import Category, Product
from .serializers import CategorySerializer, ProductSerializer


class CategoryViewSet(AdminUploadThrottleMixin, viewsets.ModelViewSet):
    throttle_scope = "admin_api"
    serializer_class = CategorySerializer
    authentication_classes = (SessionAuthentication,)
    permission_classes = (IsAdminUser,)
    filter_backends = (SearchFilter, OrderingFilter)
    search_fields = ("name", "slug", "description")
    ordering_fields = ("name", "id")
    ordering = ("name",)

    def get_queryset(self):
        queryset = Category.objects.annotate(products_count=Count("products", distinct=True))
        raw_status = self.request.query_params.get("is_active")
        if raw_status is not None:
            normalized = raw_status.lower()
            if normalized not in ("true", "false"):
                raise ValidationError({"is_active": "مقدار باید true یا false باشد."})
            queryset = queryset.filter(is_active=(normalized == "true"))
        return queryset

    def perform_destroy(self, instance):
        if instance.products.exists():
            raise ValidationError({"detail": "این دسته‌بندی دارای محصول است. ابتدا محصولات آن را به دسته‌بندی دیگری منتقل یا حذف کنید."})
        image_name = instance.image.name if instance.image else None
        instance.delete()
        if image_name:
            default_storage.delete(image_name)


class ProductViewSet(AdminUploadThrottleMixin, viewsets.ModelViewSet):
    throttle_scope = "admin_api"
    serializer_class = ProductSerializer
    authentication_classes = (SessionAuthentication,)
    permission_classes = (IsAdminUser,)
    filter_backends = (SearchFilter, OrderingFilter)
    search_fields = ("name", "short_desc", "full_desc", "category__name")
    ordering_fields = ("created_at", "name", "is_featured", "is_active")
    ordering = ("-created_at",)

    def get_queryset(self):
        queryset = Product.objects.select_related("category")
        raw_status = self.request.query_params.get("is_active")
        if raw_status is not None:
            normalized = raw_status.lower()
            if normalized not in ("true", "false"):
                raise ValidationError({"is_active": "مقدار باید true یا false باشد."})
            queryset = queryset.filter(is_active=(normalized == "true"))
        raw_featured = self.request.query_params.get("is_featured")
        if raw_featured is not None:
            normalized = raw_featured.lower()
            if normalized not in ("true", "false"):
                raise ValidationError({"is_featured": "مقدار باید true یا false باشد."})
            queryset = queryset.filter(is_featured=(normalized == "true"))
        raw_category = self.request.query_params.get("category")
        if raw_category is not None:
            try:
                category_id = int(raw_category)
            except (TypeError, ValueError):
                raise ValidationError({"category": "شناسه دسته‌بندی معتبر نیست."})
            queryset = queryset.filter(category_id=category_id)
        return queryset

    def perform_destroy(self, instance):
        image_name = instance.image.name if instance.image else None
        image_storage = instance.image.storage if instance.image else None
        instance.delete()
        if image_name and image_storage:
            image_storage.delete(image_name)
