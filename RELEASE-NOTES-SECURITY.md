# Security and deployment preparation

- Added production environment-driven Django settings with fail-fast checks for the production secret and allowed hosts; SQLite remains the default database.
- Enabled secure cookie, HTTPS, HSTS, MIME-sniffing, referrer and frame protections for production.
- Added optional Redis cache support with a persistent database-cache fallback when Redis is not configured.
- Added Django REST Framework scoped throttling to all staff API viewsets.
- Added IP-based rate limiting to public contact form POST requests with HTTP 429 responses.
- Added a stricter upload throttle for multipart admin requests containing files.
- Added django-axes login failure lockout for Django Admin.
- Added upload size/content validation for factory images and site logo; existing product/news/category image size checks remain.
- Removed local filesystem `.path` dependency from factory image orientation detection to support storage backends without a local path.
- Added WhiteNoise static storage, Gunicorn production process configuration, environment examples and deployment instructions.
- Added configurable Vite production base path for hosting the React panel at `/panel/`.
- Sanitized the stored Google Maps iframe embed before rendering and restricted admin-supplied map embeds to HTTPS Google Maps URLs.

- Kept SQLite as the default database and configured a persistent-volume path through `DB_PATH`; PostgreSQL remains an optional future override only.
- Configured one Gunicorn worker for the SQLite deployment profile and documented persistent backups and single-instance constraints.
