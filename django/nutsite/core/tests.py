"""Backend API, persistence, permission and media tests for the core app."""

from io import BytesIO

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.cache import cache
from PIL import Image
from django.test import TestCase, override_settings
from django.urls import reverse
from rest_framework.test import APIClient

from news.models import NewsItem
from products.models import Category, Product
from .models import ContactMessage, FactoryImage, SiteSetting


def tiny_png(name="test.png"):
    """Return a real, valid PNG image for ImageField/Pillow validation."""
    buffer = BytesIO()
    Image.new("RGB", (2, 2), color=(30, 120, 210)).save(buffer, format="PNG")
    return SimpleUploadedFile(
        name,
        buffer.getvalue(),
        content_type="image/png",
    )


@override_settings(MEDIA_ROOT="/tmp/nutsite-test-media-core-admin")
class CoreAdminAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.staff = get_user_model().objects.create_user(
            username="core-staff", password="Strong-test-password-123", is_staff=True
        )
        self.superuser = get_user_model().objects.create_superuser(
            username="core-root", email="root@example.test", password="Strong-test-password-123"
        )
        self.message = ContactMessage.objects.create(
            full_name="علی رضایی", phone="09120000000", message="درخواست اطلاعات محصولات"
        )

    def authenticate(self, user=None):
        self.client.force_authenticate(user=user or self.staff)

    def test_all_core_admin_endpoints_reject_anonymous_users(self):
        paths = (
            "/api/messages/", "/api/messages/summary/", "/api/factory-images/",
            "/api/site-settings/", "/api/dashboard-summary/",
        )
        for path in paths:
            with self.subTest(path=path):
                response = self.client.get(path)
                self.assertIn(response.status_code, (401, 403))

    def test_non_staff_authenticated_user_is_forbidden(self):
        regular = get_user_model().objects.create_user(
            username="regular-core", password="Strong-test-password-123", is_staff=False
        )
        self.authenticate(regular)
        for path in ("/api/messages/", "/api/factory-images/", "/api/site-settings/", "/api/dashboard-summary/"):
            with self.subTest(path=path):
                self.assertEqual(self.client.get(path).status_code, 403)

    def test_staff_user_can_list_and_retrieve_messages(self):
        self.authenticate()
        listing = self.client.get("/api/messages/")
        self.assertEqual(listing.status_code, 200)
        self.assertEqual(listing.data["count"], 1)
        self.assertEqual(listing.data["results"][0]["name"], "علی رضایی")
        detail = self.client.get(f"/api/messages/{self.message.pk}/")
        self.assertEqual(detail.status_code, 200)
        self.assertEqual(detail.data["phone"], "09120000000")

    def test_message_read_state_can_be_updated_but_content_is_read_only(self):
        self.authenticate()
        response = self.client.patch(f"/api/messages/{self.message.pk}/", {"is_read": True}, format="json")
        self.assertEqual(response.status_code, 200)
        self.message.refresh_from_db()
        self.assertTrue(self.message.is_read)

        response = self.client.patch(f"/api/messages/{self.message.pk}/", {"message": "tampered"}, format="json")
        self.assertEqual(response.status_code, 400)
        self.message.refresh_from_db()
        self.assertEqual(self.message.message, "درخواست اطلاعات محصولات")

    def test_message_filters_search_and_invalid_filter(self):
        ContactMessage.objects.create(full_name="مریم", message="پیام خوانده شده", is_read=True)
        self.authenticate()
        response = self.client.get("/api/messages/?is_read=false&search=رضایی")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(self.client.get("/api/messages/?is_read=yes").status_code, 400)

    def test_message_summary_matches_database_counts(self):
        ContactMessage.objects.create(full_name="مریم", message="پیام دوم", is_read=True)
        self.authenticate()
        response = self.client.get("/api/messages/summary/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data, {"total": 2, "unread": 1, "read": 1})

    def test_message_api_does_not_allow_create_or_put(self):
        self.authenticate()
        self.assertEqual(self.client.post("/api/messages/", {}, format="json").status_code, 405)
        self.assertEqual(self.client.put(f"/api/messages/{self.message.pk}/", {}, format="json").status_code, 405)

    def test_staff_can_delete_message(self):
        self.authenticate()
        response = self.client.delete(f"/api/messages/{self.message.pk}/")
        self.assertEqual(response.status_code, 204)
        self.assertFalse(ContactMessage.objects.filter(pk=self.message.pk).exists())

    def test_site_settings_singleton_is_created_and_updated(self):
        self.authenticate()
        response = self.client.get("/api/site-settings/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(SiteSetting.objects.count(), 1)
        self.assertEqual(response.data["brand_name"], "خشکبار آقامحمدزاده")

        response = self.client.patch("/api/site-settings/1/", {"brand_name": "برند آزمایشی", "phone_1": "021123456"}, format="json")
        self.assertEqual(response.status_code, 200)
        setting = SiteSetting.objects.get(pk=1)
        self.assertEqual(setting.brand_name, "برند آزمایشی")
        self.assertEqual(setting.phone_1, "021123456")

    def test_site_settings_reject_unknown_singleton_id(self):
        self.authenticate()
        response = self.client.patch("/api/site-settings/2/", {"brand_name": "invalid"}, format="json")
        self.assertEqual(response.status_code, 400)

    def test_dashboard_counts_reflect_related_tables(self):
        category = Category.objects.create(name="آجیل", slug="nuts")
        Product.objects.create(category=category, name="پسته", slug="pistachio", image=tiny_png())
        NewsItem.objects.create(title="خبر منتشرشده", slug="published", published_at="2026-01-01T10:00:00Z", is_published=True)
        NewsItem.objects.create(title="پیش‌نویس", slug="draft", published_at="2026-01-02T10:00:00Z", is_published=False)
        self.authenticate()
        response = self.client.get("/api/dashboard-summary/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["products"], 1)
        self.assertEqual(response.data["active_products"], 1)
        self.assertEqual(response.data["categories"], 1)
        self.assertEqual(response.data["news"], 2)
        self.assertEqual(response.data["published_news"], 1)
        self.assertEqual(response.data["messages"], 1)
        self.assertEqual(response.data["unread_messages"], 1)


@override_settings(MEDIA_ROOT="/tmp/nutsite-test-media-core")
class FactoryImageAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.staff = get_user_model().objects.create_user(username="factory-staff", password="Strong-test-password-123", is_staff=True)

    def test_factory_image_crud_and_orientation_persistence(self):
        self.client.force_authenticate(self.staff)
        response = self.client.post("/api/factory-images/", {"title": "تصویر کارخانه", "image": tiny_png(), "sort_order": 3}, format="multipart")
        self.assertEqual(response.status_code, 201, response.data)
        image = FactoryImage.objects.get(pk=response.data["id"])
        self.assertEqual(image.orientation, "square")
        self.assertTrue(response.data["image_url"])

        response = self.client.patch(f"/api/factory-images/{image.pk}/", {"title": "عنوان ویرایش‌شده", "is_active": False}, format="json")
        self.assertEqual(response.status_code, 200)
        image.refresh_from_db()
        self.assertEqual(image.title, "عنوان ویرایش‌شده")
        self.assertFalse(image.is_active)

        stored_name = image.image.name
        response = self.client.delete(f"/api/factory-images/{image.pk}/")
        self.assertEqual(response.status_code, 204)
        self.assertFalse(FactoryImage.objects.filter(pk=image.pk).exists())
        self.assertFalse(image.image.storage.exists(stored_name))


class SessionAuthenticationAndCsrfTests(TestCase):
    def setUp(self):
        self.staff = get_user_model().objects.create_user(
            username="session-staff", password="Strong-test-password-123", is_staff=True
        )
        self.message = ContactMessage.objects.create(full_name="کاربر", message="متن")

    def test_real_session_login_authorizes_staff_api_requests(self):
        client = APIClient()
        self.assertTrue(client.login(username="session-staff", password="Strong-test-password-123"))
        response = client.get("/api/messages/")
        self.assertEqual(response.status_code, 200)

    def test_session_authenticated_write_requires_csrf_token(self):
        client = APIClient(enforce_csrf_checks=True)
        self.assertTrue(client.login(username="session-staff", password="Strong-test-password-123"))
        # Django admin login page issues a CSRF cookie for the session.
        client.get("/contact/")
        response = client.patch(f"/api/messages/{self.message.pk}/", {"is_read": True}, format="json")
        self.assertEqual(response.status_code, 403)

        csrf_token = client.cookies.get("csrftoken").value
        response = client.patch(
            f"/api/messages/{self.message.pk}/", {"is_read": True}, format="json",
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(response.status_code, 200)

    def test_session_logout_removes_api_access(self):
        client = APIClient()
        self.assertTrue(client.login(username="session-staff", password="Strong-test-password-123"))
        self.assertEqual(client.get("/api/messages/").status_code, 200)
        client.logout()
        self.assertIn(client.get("/api/messages/").status_code, (401, 403))

    def test_invalid_credentials_do_not_authenticate(self):
        client = APIClient()
        self.assertFalse(client.login(username="session-staff", password="incorrect"))
        self.assertIn(client.get("/api/messages/").status_code, (401, 403))


class PublicCoreFlowTests(TestCase):
    def setUp(self):
        cache.clear()

    @override_settings(PUBLIC_CONTACT_RATE="2/h")
    def test_contact_form_returns_429_after_rate_limit(self):
        payload = {
            "full_name": "کاربر آزمایشی",
            "phone": "09120000000",
            "message": "درخواست اطلاعات",
        }
        self.assertEqual(self.client.post("/contact/", payload).status_code, 302)
        self.assertEqual(self.client.post("/contact/", payload).status_code, 302)
        limited = self.client.post("/contact/", payload)
        self.assertEqual(limited.status_code, 429)
        self.assertIn("Retry-After", limited.headers)
        self.assertEqual(limited.headers["X-RateLimit-Remaining"], "0")
        self.assertEqual(ContactMessage.objects.count(), 2)

    def test_contact_form_persists_message_and_redirects(self):
        response = self.client.post("/contact/", {
            "full_name": "مهدی رضایی", "phone": "09120000000", "message": "درخواست قیمت محصولات",
        })
        self.assertEqual(response.status_code, 302)
        self.assertEqual(response.url, "/contact/success/")
        message = ContactMessage.objects.get()
        self.assertEqual(message.full_name, "مهدی رضایی")
        self.assertEqual(message.phone, "09120000000")
        self.assertFalse(message.is_read)

    def test_contact_form_does_not_persist_empty_required_fields(self):
        response = self.client.post("/contact/", {"full_name": "", "message": ""})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(ContactMessage.objects.count(), 0)

    def test_home_page_renders_without_optional_content(self):
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
