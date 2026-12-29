# Nutsite release and deployment

The production deployment guide is at [`django/nutsite/DEPLOYMENT.md`](django/nutsite/DEPLOYMENT.md).

Key release components:

- Django production dependencies: `django/nutsite/requirements-production.txt`
- Production environment template: `django/nutsite/.env.production.example`
- Gunicorn process definition: `django/nutsite/Procfile`
- Nginx reverse-proxy template: `deploy/nginx.conf.example`
- React production environment template: `react/admin-panel/.env.production.example`

The intended topology serves the React admin panel from the same HTTPS origin at `/panel/`, while Django continues to serve the public website, `/admin/`, and `/api/`. SQLite on a Runflare persistent disk is the default production database. Mount the disk at `/app/data`, set `DB_PATH=/app/data/db.sqlite3` and `MEDIA_ROOT=/app/data/media`, then run `python scripts/prepare_persistent_storage.py` from `django/nutsite/` before migrations or starting Gunicorn. Redis is optional.

Do not commit real environment files, database dumps, or secrets. This release ZIP includes the current SQLite database and media as initial data sources. The preparation script copies them to the persistent disk only when needed; it never overwrites an existing persistent database or existing media files.
