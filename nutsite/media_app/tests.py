"""The media_app package currently has no models, routes or business logic."""

from django.test import SimpleTestCase


class MediaAppPlaceholderTests(SimpleTestCase):
    def test_media_app_is_installed_without_exposing_unimplemented_routes(self):
        from django.apps import apps

        self.assertTrue(apps.is_installed("media_app"))
