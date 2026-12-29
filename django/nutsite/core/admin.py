from django.contrib import admin
from .models import SiteSetting, ContactMessage, FactoryImage


@admin.register(SiteSetting)
class SiteSettingAdmin(admin.ModelAdmin):
    list_display = ("brand_name", "phone_1", "updated_at")


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ("full_name", "phone", "is_read", "created_at")
    list_filter = ("is_read", "created_at")
    search_fields = ("full_name", "phone", "message")
    list_editable = ("is_read",)

@admin.register(FactoryImage)
class FactoryImageAdmin(admin.ModelAdmin):
    list_display = ("title", "orientation", "is_active", "sort_order", "created_at")
    list_filter = ("orientation", "is_active")
    list_editable = ("sort_order", "is_active")