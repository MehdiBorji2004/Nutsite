# Nutsite production deployment

This project uses Django for the public website and staff API, and a Vite-built React application for the admin panel. The recommended topology is **one HTTPS origin** with the React panel at `/panel/` and Django API/admin routes on the same host. This keeps session and CSRF cookies same-origin and avoids enabling permissive CORS.

## 1. Runtime requirements

- Python 3.12+
- Node.js 20.19+
- SQLite (default database) on a persistent disk/volume
- Redis is optional; without it, Django uses its persistent database cache
- Nginx or an equivalent reverse proxy
- Persistent storage for uploaded media, or a separately configured object-storage backend

Install backend dependencies from `requirements-production.txt` and frontend dependencies with `npm ci`.

## 2. Required environment variables

Copy `.env.production.example` into the deployment platform's secret/environment configuration. Do not commit real secrets.

Set at least:

- `DJANGO_ENV=production` and `DJANGO_DEBUG=False`
- A randomly generated `DJANGO_SECRET_KEY`
- `DJANGO_ALLOWED_HOSTS` with the exact public hostnames
- `DJANGO_CSRF_TRUSTED_ORIGINS` with HTTPS origins, including scheme
- `DB_PATH` pointing to the SQLite file on a persistent disk/volume (Runflare example: `/app/data/db.sqlite3`)
- `MEDIA_ROOT` pointing to persistent storage for uploaded media (Runflare example: `/app/data/media`)
- `REDIS_URL` only if you choose to use Redis; it is not required

Production settings fail at startup if the secret key or allowed hosts are missing. SQLite is the intended initial production database for this release. Keep one application instance and one Gunicorn worker, and use persistent storage with regular backups. `DATABASE_URL` remains an optional override if you deliberately migrate to PostgreSQL later.

`SECURE_PROXY_SSL_HEADER` trusts `X-Forwarded-Proto`; only run behind a proxy that overwrites this header. The proxy must also overwrite `X-Real-IP` and correctly forward `X-Forwarded-For`. `AXES_IPWARE_PROXY_COUNT` defaults to one trusted proxy; adjust it to match the actual trusted proxy chain.

## 3. Runflare persistent disk and first-time data transfer

Create **one persistent disk** attached to the Django service and mount it at:

```text
/app/data
```

Use these environment values (or change both paths to exactly match the mount path you chose in Runflare):

```env
DB_PATH=/app/data/db.sqlite3
MEDIA_ROOT=/app/data/media
```

The release ZIP contains the project's current `db.sqlite3` and existing `media/` directory. On the first deployment, after the disk is mounted and the environment variables are set, run this command from `django/nutsite/`:

```bash
python scripts/prepare_persistent_storage.py
```

The script copies the bundled SQLite database only when the persistent database does not already exist. It checks SQLite integrity before installing the copy. It also copies missing media files without replacing files already on the persistent disk. Therefore, later deployments keep the live database and uploaded files instead of replacing them with the older copies in the release.

**Important:** run the storage preparation command before `migrate`, `createcachetable`, or starting Gunicorn. Never delete or overwrite `/app/data/db.sqlite3` during a deployment. Keep a separate backup of the database and media directory.

After successful initialization, the persistent disk is the authoritative location for the live database and media. The original `db.sqlite3` and `media/` in the release are only the initial data sources.

## 4. Backend release commands

From `django/nutsite/`:

```bash
python -m pip install -r requirements-production.txt
python manage.py check --deploy
python manage.py migrate
python manage.py createcachetable
python manage.py collectstatic --noinput
python manage.py createsuperuser
```

Create the superuser once. Do not run `createsuperuser` on every deployment.

Start the application with the included `Procfile` or:

```bash
gunicorn nutsite.wsgi:application --bind 0.0.0.0:$PORT --workers 1 --timeout 120
```

The web process must receive the environment variables above. Back up the SQLite database file and media directory regularly. Ensure the database file is on a persistent disk, not the container filesystem. Do not run multiple app instances against a local SQLite file.

## 5. Build the React admin panel

From `react/admin-panel-final/`:

```bash
npm ci
```

Copy `.env.production.example` to `.env.production` and set:

```env
VITE_BASE_PATH=/panel/
VITE_API_URL=/api
```

Then run:

```bash
npm run validate
```

The production build is generated in `dist/`. Deploy the contents of `dist/` under the same host's `/panel/` path. Vite development proxy settings are only for local development; production API routing is handled by the reverse proxy.

## 6. Reverse-proxy routing

A starting Nginx template is included at `../../deploy/nginx.conf.example`; replace its hostnames, certificate paths, upstream and filesystem paths before use. Configure the HTTPS reverse proxy to route:

- `/panel/` to the React `dist/` files, with SPA fallback to `/panel/index.html`
- `/api/` and `/admin/` to the Django/Gunicorn upstream
- `/static/` to Django's collected `staticfiles/` directory (or WhiteNoise)
- `/media/` to the persistent media directory or object storage
- Other public website paths (`/`, `/products/`, `/news/`) to Django

For requests proxied to Django, set/overwrite:

- `Host` to the original host
- `X-Forwarded-Proto` to the externally visible scheme
- `X-Real-IP` to the connecting client's IP
- `X-Forwarded-For` to the trusted proxy chain

Do not expose the Gunicorn port directly to the public internet. Limit access to `/admin/` at the proxy layer as an additional defense if operationally practical; Django Axes remains enabled as the application-level login lockout.

## 7. Rate limiting and abuse controls

- Django REST Framework admin API: `ADMIN_API_RATE` (default `120/minute`), scoped to authenticated staff users.
- Admin uploads: `ADMIN_UPLOAD_RATE` (default `20/hour`) for multipart requests that include files.
- Public contact form POST: `PUBLIC_CONTACT_RATE` (default `5/h`), keyed by client IP and returns HTTP `429` with `Retry-After`, `X-RateLimit-Limit` and `X-RateLimit-Remaining` headers when exceeded.
- Django Admin authentication: django-axes locks out repeated failures (default five failures, one-hour cool-off), keyed by username and IP.
- Redis is optional. Without Redis, the persistent Django database cache is used; create its table with `python manage.py createcachetable`.
- The default SQLite deployment is designed for a single application instance and one Gunicorn worker. Database-backed caching is persistent, but SQLite has limited write concurrency; monitor lock errors and response times.

Tune rates after observing real traffic. If a CDN/proxy is present, configure trusted client-IP forwarding; never trust arbitrary client-supplied forwarding headers.

## 8. Post-deployment verification

1. Confirm HTTPS redirects and secure session/CSRF cookies.
2. Confirm `/panel/` loads its JS/CSS assets.
3. Sign in at `/admin/`, then open `/panel/`; verify the React panel can call `/api/`.
4. Confirm anonymous API requests are denied.
5. Confirm the contact form returns `429` after its configured threshold in a staging environment.
6. Confirm repeated invalid admin logins trigger the Axes lockout.
7. Upload, replace and delete product/news/factory images; verify media persists after app restart.
8. Run `python manage.py check --deploy` and review every warning before release.

## Operational notes

- `MEDIA_ROOT` must be on a persistent volume if local filesystem storage is used. Container-local ephemeral storage is not suitable for production uploads.
- The admin panel uses Django session authentication and CSRF protection. Keep it same-origin where possible; do not disable CSRF to work around deployment routing.
- Keep the SQLite database and media directory on the Runflare persistent disk. Back up both before deployments and migrations.
- If traffic or concurrent writes outgrow SQLite, plan a deliberate migration to PostgreSQL; do not switch databases by merely setting an environment variable without migrating the data.
- Keep `.env` files, production credentials, database dumps and uploaded private data out of source control and release archives.
