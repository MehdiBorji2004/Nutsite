# Security notes and deployment checklist

## Current frontend boundary

This application is a browser-only prototype. It stores editable demo content in `localStorage`; it does not authenticate administrators, authorize operations, or protect customer records. Do not deploy it as a production admin panel or store passwords, access tokens, private customer data, or other secrets in browser storage.

React escapes ordinary text output. The code intentionally avoids `dangerouslySetInnerHTML`, `innerHTML`, `eval`, and dynamic function construction. User-selected images are limited to JPEG/PNG/WebP, checked against file signatures, decoded by the browser, resized, and re-encoded as WebP before being stored. Data loaded from local storage is shape-checked and image sources are allow-listed.

## Required before production

1. Implement authentication and server-side authorization in Django. Never rely on hidden routes or client-side checks as access control.
2. Use secure, HttpOnly, SameSite cookies for sessions where appropriate; do not place session credentials in `localStorage`.
3. Protect state-changing Django endpoints against CSRF and validate permissions on every request.
4. Validate all text, identifiers, relationships, image content, file size, and file dimensions on the server. Client-side checks are only a usability layer.
5. Store uploaded files through Django's media/storage layer; do not trust a filename, extension, MIME header, or browser-provided path.
6. Serve the panel and API over HTTPS. Configure HSTS only after HTTPS is fully enabled.
7. Configure response headers at Django/reverse-proxy level. A production starting point is:

   - `X-Content-Type-Options: nosniff`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
   - `Content-Security-Policy: default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data:; font-src 'self' https://fonts.gstatic.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; script-src 'self'; connect-src 'self'`

   Adjust `connect-src` to the exact API origin if the API is hosted separately. Test the policy in report-only mode before enforcing it. Do not copy the production CSP unchanged into the Vite development server; HMR needs development-specific allowances.
8. Restrict CORS to the exact trusted frontend origin. Do not use wildcard origins with credentials.
9. Keep the Vite development server bound to localhost. Do not expose it to the public internet.
10. Run `npm audit` and review the full dependency tree before each production release. Commit the generated `package-lock.json` so installations are reproducible.

## Checks included

- `npm run source-check`: TypeScript syntax, relative imports, explicit `any`, and unsafe HTML injection API checks.
- `npm run test:unit`: unit tests for text normalization, search, Instagram URL validation, and local-storage data validation.
- `npm run type-check`: strict TypeScript compilation.
- `npm run build`: production Vite build after TypeScript succeeds.
- `npm run audit:all`: npm advisory scan for the complete dependency tree (requires registry access).
