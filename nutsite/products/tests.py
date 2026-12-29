"""Catalog API, database integrity, media and public visibility tests."""

from io import BytesIO

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from PIL import Image
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from .models import Category, Product


def tiny_png(name="test.png"):
    """Return a real, valid PNG image for ImageField/Pillow validation."""
    buffer = BytesIO()
    Image.new("RGB", (2, 2), color=(30, 120, 210)).save(buffer, format="PNG")
    return SimpleUploadedFile(
        name,
        buffer.getvalue(),
        content_type="image/png",
    )


@override_settings(MEDIA_ROOT="/tmp/nutsite-test-media-products")
class CatalogApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.staff = get_user_model().objects.create_user(username="catalog-staff", password="Strong-test-password-123", is_staff=True)
        self.category = Category.objects.create(name="آجیل", slug="nuts")

    def auth(self, user=None):
        self.client.force_authenticate(user or self.staff)

    def test_catalog_endpoints_require_staff(self):
        for path in ("/api/categories/", "/api/products/"):
            with self.subTest(path=path):
                self.assertIn(self.client.get(path).status_code, (401, 403))
        regular = get_user_model().objects.create_user(username="catalog-user", password="Strong-test-password-123")
        self.auth(regular)
        self.assertEqual(self.client.get("/api/categories/").status_code, 403)
        self.assertEqual(self.client.get("/api/products/").status_code, 403)

    def test_category_create_update_filter_and_unique_slug(self):
        self.auth()
        response = self.client.post("/api/categories/", {"name": "آجیل", "is_active": True, "color": "sand"}, format="json")
        self.assertEqual(response.status_code, 201, response.data)
        category = Category.objects.get(pk=response.data["id"])
        self.assertNotEqual(category.slug, self.category.slug)
        self.assertTrue(category.slug)

        response = self.client.patch(f"/api/categories/{category.pk}/", {"name": "خشکبار", "is_active": False}, format="json")
        self.assertEqual(response.status_code, 200)
        category.refresh_from_db()
        self.assertEqual(category.name, "خشکبار")
        self.assertFalse(category.is_active)
        self.assertEqual(self.client.get("/api/categories/?is_active=false").data["count"], 1)
        self.assertEqual(self.client.get("/api/categories/?is_active=unknown").status_code, 400)

    def test_category_image_upload_remove_and_invalid_combination(self):
        self.auth()
        response = self.client.patch(f"/api/categories/{self.category.pk}/", {"image": tiny_png()}, format="multipart")
        self.assertEqual(response.status_code, 200, response.data)
        self.category.refresh_from_db()
        old_name = self.category.image.name
        self.assertTrue(response.data["image_url"])

        response = self.client.patch(f"/api/categories/{self.category.pk}/", {"remove_image": True}, format="json")
        self.assertEqual(response.status_code, 200)
        self.category.refresh_from_db()
        self.assertFalse(self.category.image)
        self.assertFalse(self.category.image.storage.exists(old_name))

        response = self.client.patch(f"/api/categories/{self.category.pk}/", {"image": tiny_png(), "remove_image": True}, format="multipart")
        self.assertEqual(response.status_code, 400)

    def test_category_with_products_cannot_be_deleted(self):
        self.auth()
        product = Product.objects.create(category=self.category, name="پسته", slug="pistachio", image=tiny_png())
        response = self.client.delete(f"/api/categories/{self.category.pk}/")
        self.assertEqual(response.status_code, 400)
        self.assertTrue(Category.objects.filter(pk=self.category.pk).exists())
        self.assertTrue(Product.objects.filter(pk=product.pk).exists())

    def test_category_without_products_can_be_deleted(self):
        self.auth()
        response = self.client.delete(f"/api/categories/{self.category.pk}/")
        self.assertEqual(response.status_code, 204)
        self.assertFalse(Category.objects.filter(pk=self.category.pk).exists())

    def test_product_create_requires_image_and_generates_unique_slug(self):
        self.auth()
        payload = {"category": self.category.pk, "name": "پسته", "short_desc": "توضیح کوتاه"}
        response = self.client.post("/api/products/", payload, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertIn("image", response.data)

        payload["image"] = tiny_png()
        response = self.client.post("/api/products/", payload, format="multipart")
        self.assertEqual(response.status_code, 201, response.data)
        first = Product.objects.get(pk=response.data["id"])
        self.assertTrue(first.slug)
        self.assertTrue(response.data["image_url"])

        payload["image"] = tiny_png("second.png")
        response = self.client.post("/api/products/", payload, format="multipart")
        self.assertEqual(response.status_code, 201, response.data)
        second = Product.objects.get(pk=response.data["id"])
        self.assertNotEqual(first.slug, second.slug)

    def test_product_image_larger_than_three_megabytes_is_rejected(self):
        self.auth()
        oversized = SimpleUploadedFile(
            "oversized.png",
            tiny_png().read() + (b"0" * (3 * 1024 * 1024 + 1)),
            content_type="image/png",
        )
        response = self.client.post(
            "/api/products/",
            {"category": self.category.pk, "name": "محصول حجیم", "image": oversized},
            format="multipart",
        )
        self.assertEqual(response.status_code, 400)

    def test_product_update_status_and_image_replacement(self):
        product = Product.objects.create(category=self.category, name="بادام", slug="almond", image=tiny_png())
        self.auth()
        old_name = product.image.name
        response = self.client.patch(f"/api/products/{product.pk}/", {"is_active": False, "is_featured": True, "image": tiny_png("new.png")}, format="multipart")
        self.assertEqual(response.status_code, 200, response.data)
        product.refresh_from_db()
        self.assertFalse(product.is_active)
        self.assertTrue(product.is_featured)
        self.assertFalse(product.image.storage.exists(old_name))

    def test_product_filters_search_and_invalid_query_parameters(self):
        active = Product.objects.create(category=self.category, name="پسته", slug="pistachio", image=tiny_png())
        inactive = Product.objects.create(category=self.category, name="بادام", slug="almond", image=tiny_png("almond.png"), is_active=False, is_featured=True)
        self.auth()
        response = self.client.get(f"/api/products/?category={self.category.pk}&is_active=true&search=پسته")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(response.data["results"][0]["id"], active.pk)
        self.assertEqual(self.client.get("/api/products/?is_active=bad").status_code, 400)
        self.assertEqual(self.client.get("/api/products/?is_featured=bad").status_code, 400)
        self.assertEqual(self.client.get("/api/products/?category=bad").status_code, 400)

    def test_product_delete_removes_database_record_and_media(self):
        product = Product.objects.create(category=self.category, name="فندق", slug="hazelnut", image=tiny_png())
        stored_name = product.image.name
        storage = product.image.storage
        self.auth()
        response = self.client.delete(f"/api/products/{product.pk}/")
        self.assertEqual(response.status_code, 204)
        self.assertFalse(Product.objects.filter(pk=product.pk).exists())
        self.assertFalse(storage.exists(stored_name))

    def test_category_deletion_cascade_rule_is_explicit_at_database_level(self):
        product = Product.objects.create(category=self.category, name="گردو", slug="walnut", image=tiny_png())
        # The API deliberately blocks this operation; direct ORM deletion follows FK CASCADE.
        self.category.delete()
        self.assertFalse(Product.objects.filter(pk=product.pk).exists())

    def test_public_catalog_hides_inactive_products_and_categories(self):
        visible = Product.objects.create(category=self.category, name="پسته", slug="visible-pistachio", image=tiny_png())
        hidden = Product.objects.create(category=self.category, name="بادام", slug="hidden-almond", image=tiny_png("hidden.png"), is_active=False)
        hidden_category = Category.objects.create(name="دسته مخفی", slug="hidden-category", is_active=False)
        hidden_category_product = Product.objects.create(category=hidden_category, name="فندق", slug="hidden-hazelnut", image=tiny_png("hidden-category.png"))

        listing = self.client.get("/products/")
        self.assertEqual(listing.status_code, 200)
        self.assertContains(listing, visible.name)
        self.assertNotContains(listing, hidden.name)
        self.assertNotContains(listing, hidden_category_product.name)
        self.assertEqual(self.client.get(f"/products/{hidden.slug}/").status_code, 404)
        self.assertEqual(self.client.get(f"/products/{hidden_category_product.slug}/").status_code, 404)
        self.assertEqual(self.client.get(f"/products/{visible.slug}/").status_code, 200)
