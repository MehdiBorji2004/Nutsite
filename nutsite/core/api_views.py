from django.db.models import Count, Q
from rest_framework import mixins, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework.authentication import SessionAuthentication
from rest_framework.filters import OrderingFilter, SearchFilter

from .throttling import AdminUploadThrottleMixin
from .models import ContactMessage, FactoryImage, SiteSetting
from products.models import Category, Product
from news.models import NewsItem
from .serializers import ContactMessageSerializer, FactoryImageSerializer, SiteSettingSerializer


class ContactMessageViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    """Staff-only API for reviewing contact form submissions."""

    throttle_scope = "admin_api"

    serializer_class = ContactMessageSerializer
    authentication_classes = (SessionAuthentication,)
    permission_classes = (IsAdminUser,)
    queryset = ContactMessage.objects.all().only(
        "id", "full_name", "phone", "message", "is_read", "created_at"
    )
    filter_backends = (SearchFilter, OrderingFilter)
    search_fields = ("full_name", "phone", "message")
    ordering_fields = ("created_at", "is_read", "full_name")
    ordering = ("-created_at",)
    http_method_names = ("get", "patch", "delete", "head", "options")

    def get_queryset(self):
        queryset = super().get_queryset()
        raw_status = self.request.query_params.get("is_read")
        if raw_status is not None:
            normalized = raw_status.lower()
            if normalized not in ("true", "false"):
                raise ValidationError({"is_read": "مقدار باید true یا false باشد."})
            queryset = queryset.filter(is_read=(normalized == "true"))
        return queryset

    def partial_update(self, request, *args, **kwargs):
        allowed_fields = {"is_read"}
        unexpected_fields = set(request.data.keys()) - allowed_fields
        if unexpected_fields:
            raise ValidationError({
                "detail": "فقط تغییر وضعیت خوانده‌شدن پیام مجاز است.",
                "fields": sorted(unexpected_fields),
            })
        return super().partial_update(request, *args, **kwargs)

    @action(detail=False, methods=("get",), url_path="summary")
    def summary(self, request):
        stats = ContactMessage.objects.aggregate(
            total=Count("id"),
            unread=Count("id", filter=Q(is_read=False)),
            read=Count("id", filter=Q(is_read=True)),
        )
        return Response(stats)


class FactoryImageViewSet(AdminUploadThrottleMixin, viewsets.ModelViewSet):
    throttle_scope = "admin_api"
    serializer_class = FactoryImageSerializer
    authentication_classes = (SessionAuthentication,)
    permission_classes = (IsAdminUser,)
    queryset = FactoryImage.objects.all()
    filter_backends = (SearchFilter, OrderingFilter)
    search_fields = ("title",)
    ordering_fields = ("sort_order", "created_at", "title")
    ordering = ("sort_order", "-created_at")
    http_method_names = ("get", "post", "patch", "delete", "head", "options")

    def perform_destroy(self, instance):
        if instance.image:
            instance.image.delete(save=False)
        instance.delete()


class SiteSettingViewSet(AdminUploadThrottleMixin, viewsets.ViewSet):
    throttle_scope = "admin_api"
    authentication_classes = (SessionAuthentication,)
    permission_classes = (IsAdminUser,)

    def list(self, request):
        setting, _ = SiteSetting.objects.get_or_create(pk=1)
        return Response(SiteSettingSerializer(setting, context={"request": request}).data)

    def partial_update(self, request, pk=None):
        if pk not in (None, "1"):
            raise ValidationError({"detail": "تنظیمات سایت فقط یک رکورد دارد."})
        setting, _ = SiteSetting.objects.get_or_create(pk=1)
        serializer = SiteSettingSerializer(setting, data=request.data, partial=True, context={"request": request})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class DashboardSummaryViewSet(viewsets.ViewSet):
    throttle_scope = "admin_api"
    authentication_classes = (SessionAuthentication,)
    permission_classes = (IsAdminUser,)

    def list(self, request):
        return Response({
            "products": Product.objects.count(),
            "active_products": Product.objects.filter(is_active=True).count(),
            "categories": Category.objects.count(),
            "active_categories": Category.objects.filter(is_active=True).count(),
            "news": NewsItem.objects.count(),
            "published_news": NewsItem.objects.filter(is_published=True).count(),
            "messages": ContactMessage.objects.count(),
            "unread_messages": ContactMessage.objects.filter(is_read=False).count(),
            "factory_images": FactoryImage.objects.count(),
            "active_factory_images": FactoryImage.objects.filter(is_active=True).count(),
        })
