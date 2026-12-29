"""News API, public visibility, media lifecycle and permission tests."""

from datetime import datetime, timezone
from io import BytesIO

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from PIL import Image
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from .models import NewsImage, NewsItem


def tiny_png(name="test.png"):
    """Return a real, valid PNG image for ImageField/Pillow validation."""
    buffer = BytesIO()
    Image.new("RGB", (2, 2), color=(30, 120, 210)).save(buffer, format="PNG")
    return SimpleUploadedFile(
        name,
        buffer.getvalue(),
        content_type="image/png",
    )

@override_settings(MEDIA_ROOT="/tmp/nutsite-test-media-news")
class NewsAdminAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.staff = get_user_model().objects.create_user(username="news-staff", password="Strong-test-password-123", is_staff=True)
        self.news = NewsItem.objects.create(
            title="خبر اولیه", slug="initial-news", summary="خلاصه", body="متن خبر",
            published_at=datetime(2026, 1, 1, tzinfo=timezone.utc), is_published=True,
        )

    def auth(self):
        self.client.force_authenticate(self.staff)

    def test_news_api_requires_staff(self):
        self.assertIn(self.client.get("/api/news/").status_code, (401, 403))
        self.assertIn(self.client.get("/api/news-images/").status_code, (401, 403))
        regular = get_user_model().objects.create_user(username="news-user", password="Strong-test-password-123")
        self.client.force_authenticate(regular)
        self.assertEqual(self.client.get("/api/news/").status_code, 403)

    def test_admin_can_list_retrieve_and_filter_news(self):
        NewsItem.objects.create(title="پیش‌نویس", slug="draft-news", published_at=datetime(2026, 1, 2, tzinfo=timezone.utc), is_published=False)
        self.auth()
        response = self.client.get("/api/news/?is_published=true&search=خبر")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(response.data["results"][0]["slug"], "initial-news")
        self.assertEqual(self.client.get(f"/api/news/{self.news.pk}/").status_code, 200)
        self.assertEqual(self.client.get("/api/news/?is_published=invalid").status_code, 400)

    def test_create_news_generates_unique_slug_and_defaults(self):
        self.auth()
        payload = {"title": "خبر اولیه", "summary": "خلاصه جدید", "body": "متن", "published_at": "2026-02-01T10:00:00Z", "is_published": False}
        response = self.client.post("/api/news/", payload, format="json")
        self.assertEqual(response.status_code, 201, response.data)
        created = NewsItem.objects.get(pk=response.data["id"])
        self.assertNotEqual(created.slug, self.news.slug)
        self.assertTrue(created.slug)
        self.assertFalse(created.is_published)

    def test_update_publish_state_and_remove_cover(self):
        self.news.cover = tiny_png()
        self.news.save()
        old_name = self.news.cover.name
        self.auth()
        response = self.client.patch(f"/api/news/{self.news.pk}/", {"is_published": False, "remove_cover": True}, format="multipart")
        self.assertEqual(response.status_code, 200, response.data)
        self.news.refresh_from_db()
        self.assertFalse(self.news.is_published)
        self.assertFalse(self.news.cover)
        self.assertFalse(self.news.cover.storage.exists(old_name))

    def test_cover_upload_and_replacement(self):
        self.auth()
        response = self.client.patch(f"/api/news/{self.news.pk}/", {"cover": tiny_png("cover.png")}, format="multipart")
        self.assertEqual(response.status_code, 200, response.data)
        self.news.refresh_from_db()
        first_name = self.news.cover.name
        response = self.client.patch(f"/api/news/{self.news.pk}/", {"cover": tiny_png("replacement.png")}, format="multipart")
        self.assertEqual(response.status_code, 200, response.data)
        self.news.refresh_from_db()
        self.assertNotEqual(self.news.cover.name, first_name)
        self.assertFalse(self.news.cover.storage.exists(first_name))

    def test_cover_larger_than_three_megabytes_is_rejected(self):
        self.auth()
        oversized = SimpleUploadedFile(
            "oversized.png",
            tiny_png().read() + (b"0" * (3 * 1024 * 1024 + 1)),
            content_type="image/png",
        )
        response = self.client.patch(
            f"/api/news/{self.news.pk}/", {"cover": oversized}, format="multipart"
        )
        self.assertEqual(response.status_code, 400)

    def test_cover_cannot_be_uploaded_and_removed_in_same_request(self):
        self.auth()
        response = self.client.patch(f"/api/news/{self.news.pk}/", {"cover": tiny_png(), "remove_cover": True}, format="multipart")
        self.assertEqual(response.status_code, 400)

    def test_gallery_images_crud_filter_and_limit(self):
        self.auth()
        response = self.client.post("/api/news-images/", {"news": self.news.pk, "image": tiny_png(), "caption": "نمای کارخانه", "sort_order": 2}, format="multipart")
        self.assertEqual(response.status_code, 201, response.data)
        image = NewsImage.objects.get(pk=response.data["id"])
        self.assertTrue(response.data["image_url"])

        response = self.client.get(f"/api/news-images/?news={self.news.pk}")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(self.client.get("/api/news-images/?news=bad").status_code, 400)

        response = self.client.patch(f"/api/news-images/{image.pk}/", {"caption": "ویرایش"}, format="json")
        self.assertEqual(response.status_code, 200)
        image.refresh_from_db()
        self.assertEqual(image.caption, "ویرایش")

        stored_name = image.image.name
        self.assertEqual(self.client.delete(f"/api/news-images/{image.pk}/").status_code, 204)
        self.assertFalse(image.image.storage.exists(stored_name))

    def test_gallery_limit_is_ten(self):
        self.auth()
        for index in range(10):
            NewsImage.objects.create(news=self.news, image=tiny_png(f"gallery-{index}.png"))
        response = self.client.post("/api/news-images/", {"news": self.news.pk, "image": tiny_png("eleventh.png")}, format="multipart")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(self.news.gallery.count(), 10)

    def test_deleting_news_cascades_gallery_and_deletes_media(self):
        self.news.cover = tiny_png("cover.png")
        self.news.save()
        gallery = NewsImage.objects.create(news=self.news, image=tiny_png("gallery.png"))
        cover_name, gallery_name = self.news.cover.name, gallery.image.name
        self.auth()
        response = self.client.delete(f"/api/news/{self.news.pk}/")
        self.assertEqual(response.status_code, 204)
        self.assertFalse(NewsItem.objects.filter(pk=self.news.pk).exists())
        self.assertFalse(NewsImage.objects.filter(pk=gallery.pk).exists())
        self.assertFalse(self.news.cover.storage.exists(cover_name))
        self.assertFalse(gallery.image.storage.exists(gallery_name))

    def test_public_news_pages_hide_unpublished_items(self):
        draft = NewsItem.objects.create(title="خبر خصوصی", slug="private-news", published_at=datetime(2026, 1, 3, tzinfo=timezone.utc), is_published=False)
        listing = self.client.get("/news/")
        self.assertEqual(listing.status_code, 200)
        self.assertContains(listing, self.news.title)
        self.assertNotContains(listing, draft.title)
        self.assertEqual(self.client.get(f"/news/{draft.slug}/").status_code, 404)
        self.assertEqual(self.client.get(f"/news/{self.news.slug}/").status_code, 200)
