# Frontend automated tests

The frontend uses Node's built-in test runner (`node:test`) and the TypeScript compiler already listed in `devDependencies`. No additional test framework is required for the current unit and service tests.

## Install dependencies

From `react/admin-panel-final/`:

```bash
npm install
```

## Run tests

```bash
npm run test:unit
```

The command runs both test files:

- `scripts/unit-tests.mjs`: Persian search normalization, URL validation, local data contract and image dimension parsing.
- `scripts/service-tests.mjs`: API service mapping, query parameters, pagination, CRUD methods, multipart payloads, gallery synchronization and error propagation.

API requests are mocked in service tests. They do not contact the Django server or modify real records.

## Run static checks and production build

```bash
npm run source-check
npm run type-check
npm run build
```

Or run the project's combined validation command:

```bash
npm run validate
```

## Current scope

The unit/service suite tests pure utilities and the API service layer with mocked requests. The Playwright suite below covers browser navigation, authenticated access, form dialogs, core filters, settings visibility, and one category create/delete journey.

## End-to-End tests (Playwright)

The browser tests exercise the real React admin panel through Vite and authenticate through Django's existing `/admin/` session login. They do not bypass Django session authentication or CSRF handling.

### Prerequisites

- Start the Django development server from `django/nutsite`:

  ```bash
  python manage.py runserver 127.0.0.1:8000
  ```

- Use a dedicated local/test database. The category CRUD E2E test creates and deletes a record through the real API; never point these tests at production data.
- In `react/admin-panel-final`, install dependencies and Playwright's Chromium browser:

  ```bash
  npm install
  npx playwright install chromium
  ```

- Set `E2E_ADMIN_USERNAME` and `E2E_ADMIN_PASSWORD` in the shell to a Django staff/superuser account. The example file documents the required names; Playwright does not automatically load `.env.e2e`. Keep credentials out of source control.

  PowerShell example:

  ```powershell
  $env:E2E_ADMIN_USERNAME = "your-admin-username"
  $env:E2E_ADMIN_PASSWORD = "your-admin-password"
  ```

### Run

```bash
npm run test:e2e
```

Optional interactive/headed runs and HTML report:

```bash
npm run test:e2e:ui
npm run test:e2e:headed
npm run test:e2e:report
```

`E2E_BASE_URL` defaults to `http://127.0.0.1:5173`. Playwright starts the Vite dev server automatically; Django must already be running at the proxy target configured in `vite.config.ts` (`http://127.0.0.1:8000`). Authenticated tests are skipped when the admin credentials are not provided. Screenshots, traces, and video are retained on test failures; the HTML report is written to `playwright-report/`.
