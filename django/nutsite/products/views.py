from django.shortcuts import render, get_object_or_404
from .models import Product, Category


def product_list(request):
    category_slug = request.GET.get("category")
    categories = Category.objects.filter(is_active=True)
    products = Product.objects.select_related("category").filter(is_active=True, category__is_active=True)

    if category_slug:
        products = products.filter(category__slug=category_slug)

    return render(
        request,
        "products/list.html",
        {
            "categories": categories,
            "products": products,
            "active_category": category_slug,
        },
    )


def product_detail(request, slug):
    product = get_object_or_404(Product.objects.select_related("category"), slug=slug, is_active=True, category__is_active=True)

    related_products = Product.objects.filter(category=product.category, is_active=True).exclude(
        id=product.id
    )[:6]

    prev_product = Product.objects.filter(id__lt=product.id, is_active=True, category__is_active=True).order_by("-id").first()
    next_product = Product.objects.filter(id__gt=product.id, is_active=True, category__is_active=True).order_by("id").first()

    return render(
        request,
        "products/detail.html",
        {
            "product": product,
            "related_products": related_products,
            "prev_product": prev_product,
            "next_product": next_product,
        },
    )
