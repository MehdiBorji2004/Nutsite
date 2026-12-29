# Admin API additions

The React admin panel uses the following staff-only endpoints in addition to messages, news, products and categories:

- `GET /api/factory-images/` — list factory gallery images.
- `POST /api/factory-images/` — upload a factory image (`image`, `title`, `is_active`, `sort_order`).
- `PATCH /api/factory-images/{id}/` — update image metadata and optionally replace the image.
- `DELETE /api/factory-images/{id}/` — delete the record and its stored image.
- `GET /api/site-settings/` — retrieve the singleton site settings record (created on first read).
- `PATCH /api/site-settings/1/` — update site identity, contact, social, map and logo fields.
- `GET /api/dashboard-summary/` — retrieve database-backed counts for products, categories, news, messages and factory images.

All endpoints use Django session authentication and require a staff account. Sign in at `/admin/` before opening the React panel. Uploaded images are stored through Django's configured `MEDIA_ROOT` and served under `MEDIA_URL` in development.

## Backend test suite

The backend regression suite lives in each Django app's `tests.py` file. Install the test dependencies with `pip install -r requirements-test.txt`, then run `python manage.py test` from this directory. See [TESTING.md](TESTING.md) for coverage, commands, isolation behavior, and test scope.
