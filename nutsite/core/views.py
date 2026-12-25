import math

from django.conf import settings
from django.http import HttpResponse
from django.shortcuts import redirect, render
from django_ratelimit.core import get_usage

from .models import ContactMessage, FactoryImage
from products.models import Product
from news.models import NewsItem

from django.db import connection

def trusted_client_ip(group, request):
    # X-Real-IP must be overwritten by the trusted reverse proxy.
    return request.META.get("HTTP_X_REAL_IP") or request.META.get(
        "REMOTE_ADDR", "unknown"
    )


def home(request):
    print("========== HOME VIEW REACHED ==========", flush=True)

    print("DB PATH:", connection.settings_dict["NAME"])
    print("PRODUCTS TABLE:", "products_product" in connection.introspection.table_names())

    try:
        featured_qs = Product.objects.filter(
            is_featured=True
        ).select_related("category")

        featured_products = list(featured_qs[:10])

        print("========== PRODUCTS QUERY SUCCESSFUL ==========", flush=True)

        needed = 10 - len(featured_products)

        if needed > 0:
            filler_products = list(
                Product.objects.filter(is_featured=False)
                .select_related("category")
                .order_by("?")[:needed]
            )
            featured_products.extend(filler_products)

        latest_news = list(
            NewsItem.objects.filter(is_published=True)[:3]
        )

        print("========== NEWS QUERY SUCCESSFUL ==========", flush=True)

        factory_images = list(
            FactoryImage.objects.filter(is_active=True)[:4]
        )

        print("========== FACTORY IMAGES QUERY SUCCESSFUL ==========", flush=True)

        return render(
            request,
            "core/home.html",
            {
                "featured_products": featured_products,
                "latest_news": latest_news,
                "factory_images": factory_images,
            },
        )

    except Exception as exc:
        print("========== HOME VIEW ERROR ==========", flush=True)
        print(repr(exc), flush=True)
        raise


def about(request):
    return render(request, "core/about.html")


def contact(request):
    success = False

    if request.method == "POST":
        usage = get_usage(
            request,
            group="core.contact",
            key=trusted_client_ip,
            rate=settings.PUBLIC_CONTACT_RATE,
            method="POST",
            increment=True,
        )

        if usage and usage["should_limit"]:
            retry_after = max(
                1, math.ceil(usage.get("time_left") or 3600)
            )

            return HttpResponse(
                "تعداد درخواست‌های شما بیش از حد مجاز است. لطفاً بعداً دوباره تلاش کنید.",
                status=429,
                content_type="text/plain; charset=utf-8",
                headers={
                    "Retry-After": str(retry_after),
                    "Cache-Control": "no-store",
                    "X-RateLimit-Limit": str(usage.get("limit", "")),
                    "X-RateLimit-Remaining": "0",
                },
            )

        full_name = request.POST.get("full_name", "").strip()
        phone = request.POST.get("phone", "").strip()
        message = request.POST.get("message", "").strip()

        if full_name and message:
            ContactMessage.objects.create(
                full_name=full_name,
                phone=phone,
                message=message,
            )
            return redirect("contact_success")

    return render(request, "core/contact.html", {"success": success})


def contact_success(request):
    return render(request, "core/contact.html", {"success": True})