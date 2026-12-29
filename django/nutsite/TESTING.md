# Backend automated testing

This document describes the backend test suite for the Django project. Tests use Django's built-in test runner and Django REST Framework's `APIClient`; no live database, production credentials, or external service is required.

## Install test dependencies

Create and activate a virtual environment, then install the complete application dependencies:

```bash
python -m pip install -r requirements-test.txt
```

The project migration files were generated with Django 6.0.x, so the test environment is pinned to the compatible Django 6.0 minor line. Keep the deployed Django version aligned with the project's migration/runtime requirements.

## Run all backend tests

From `django/nutsite/`:

```bash
python manage.py test
```

Run a specific app:

```bash
python manage.py test core
python manage.py test news
python manage.py test products
```

Run with verbose output:

```bash
python manage.py test --verbosity 2
```

Django creates an isolated test database and destroys it after the run. The suite does not use the bundled `db.sqlite3` as its test database. Uploaded test images are written under `/tmp/nutsite-test-media-*`, not the project's real media directory.

## Current coverage

- Session authentication, staff permission boundaries, anonymous and non-staff denial.
- CSRF enforcement for authenticated session-based write requests.
- Contact message listing, detail, read-state update, immutable message fields, filtering, summary and deletion.
- Site settings singleton creation, update and invalid singleton identifier handling.
- Dashboard aggregate counts against persisted records.
- Factory image upload, orientation detection, update, delete and media cleanup.
- News CRUD, generated unique slugs, publication filters, cover upload/replacement/removal, gallery CRUD, gallery cap, cascade deletion and public visibility.
- Category and product creation/update/deletion, unique slugs, validation, filters, image lifecycle, category/product relationships and public visibility.
- Public contact form persistence, homepage rendering, and HTTP 429 rate-limit behavior.

## Important scope notes

- Tests use the configured Django test database. Do not point test settings at production data.
- `force_authenticate` is used in many API behavior tests to isolate permission and endpoint behavior; dedicated session tests exercise actual login, logout and CSRF handling.
- The current project uses SQLite in the supplied settings. If production uses PostgreSQL or another database, add a CI job against that production database engine to catch engine-specific behavior.
- These tests verify application behavior, not infrastructure concerns such as reverse-proxy headers, TLS termination, object-storage IAM, backups, rate limiting, or deployment secrets. Those require separate staging checks.
- If API routes or serializer fields change, update the tests alongside the implementation.

## Security controls introduced

- DRF scoped throttling is enabled for staff API viewsets.
- Public contact form POST requests use an IP-based limit and return HTTP 429 when exceeded.
- Django Admin login failures are tracked and locked out by django-axes.
- Rate-limit and lockout state uses Redis in production; local development/tests use local-memory cache.
