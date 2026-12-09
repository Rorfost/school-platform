# Environment Variables Reference

This is the authoritative environment variable reference for **Rorfost School Platform**.
All variable names are verified against `backend/src/main/resources/application.yml`, `frontend/functions/api/[[catchall]].ts`, `frontend/index.html`, and `.github/workflows/deploy-frontend.yml`.

> [!CAUTION]
> Never commit real passwords, database URLs, private keys, `PORTAL_GATEWAY_TOKEN`, or `TURNSTILE_SECRET_KEY` to Git.
> Never place server secrets in `VITE_*` variables — all `VITE_*` variables are embedded into public client bundles.

---

## 1. Backend Variables (Render Web Service)

| Variable | Required | Classification | Phase | Default | Purpose & Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `DB_URL` | Yes | Server Secret | Runtime | — | PostgreSQL JDBC URL (e.g. `jdbc:postgresql://<host>:5432/<db>?sslmode=require`). |
| `DB_USERNAME` | Yes | Server Secret | Runtime | — | PostgreSQL database username. |
| `DB_PASSWORD` | Yes | Server Secret | Runtime | — | PostgreSQL database password. |
| `DB_POOL_MAX_SIZE` | No | Config | Runtime | `3` | HikariCP maximum pool size. |
| `DB_POOL_MIN_IDLE` | No | Config | Runtime | `0` | HikariCP minimum idle connections. |
| `PORT` | No | Config | Runtime | `8080` | HTTP server port (set automatically by Render). |
| `APP_GATEWAY_ENABLED` | Yes | Config | Runtime | `true` | Enforces `X-Portal-Gateway-Token` authentication on `/api/*`. Must be `true` in production. |
| `CORS_ALLOWED_ORIGINS` | Yes | Config | Runtime | `http://localhost:5173` | Comma-separated full origins (with `https://`), e.g. `https://dhadhana-school-pages.pages.dev`. |
| `SESSION_COOKIE_SECURE` | Yes | Config | Runtime | `true` | Sets `Secure` flag on `SESSION` cookie. Must be `true` in production HTTPS. |
| `SESSION_TIMEOUT` | No | Config | Runtime | `8h` | JDBC session inactivity timeout. |
| `TURNSTILE_ENABLED` | Yes | Config | Runtime | `false` | Enables server-side Cloudflare Turnstile verification. Set `true` in production. |
| `TURNSTILE_SECRET_KEY` | Conditional | Server Secret | Runtime | `""` | Cloudflare Turnstile secret key. Required when `TURNSTILE_ENABLED=true`. |
| `TURNSTILE_EXPECTED_HOSTNAMES` | Conditional | Config | Runtime | `""` | Comma-separated bare hostnames (no `https://`), e.g. `dhadhana-school-pages.pages.dev`. |
| `TURNSTILE_CONNECT_TIMEOUT_MS` | No | Config | Runtime | `3000` | HTTP connect timeout (ms) for Turnstile siteverify. |
| `TURNSTILE_READ_TIMEOUT_MS` | No | Config | Runtime | `5000` | HTTP read timeout (ms) for Turnstile siteverify. |
| `IMAGEKIT_URL_ENDPOINT` | Yes | Public/Config | Runtime | `""` | ImageKit URL endpoint for media delivery. |
| `IMAGEKIT_PUBLIC_KEY` | Yes | Public/Config | Runtime | — | ImageKit public key (used by `ImageKitObjectStorage`). |
| `IMAGEKIT_PRIVATE_KEY` | Yes | Server Secret | Runtime | — | ImageKit private key for server-side uploads/deletes. |
| `LOGIN_MAX_ATTEMPTS` | No | Config | Runtime | `5` | Max failed login attempts before temporary lockout. |
| `LOGIN_ATTEMPT_WINDOW` | No | Config | Runtime | `10m` | Sliding window duration for login rate limiter. |
| `UPLOAD_MAX_FILE_SIZE` | No | Config | Runtime | `10MB` | Maximum single multipart file upload size. |
| `UPLOAD_MAX_REQUEST_SIZE` | No | Config | Runtime | `12MB` | Maximum multipart HTTP request size. |
| `APP_PUBLIC_FEATURE_CACHE_ENABLED` | No | Config | Runtime | `true` | Enables bounded 30s in-memory cache for public feature snapshots. |
| `APP_LOG_LEVEL` | No | Config | Runtime | `INFO` | Log level for `com.rorfost.schoolportal`. |
| `APP_METRICS_TIMERS_ENABLED` | No | Config | Runtime | `false` | Enables Micrometer request timers (keep `false` on Render Free). |
| `APP_METRICS_SLOW_REQUEST_LOGGING_ENABLED` | No | Config | Runtime | `false` | Logs requests exceeding `APP_METRICS_SLOW_REQUEST_THRESHOLD`. |
| `APP_METRICS_SLOW_REQUEST_THRESHOLD` | No | Config | Runtime | `2000ms` | Threshold for slow-request diagnostic logging. |
| `APP_METRICS_SLOW_REQUEST_SAMPLE_RATE` | No | Config | Runtime | `0.1` | Sampling rate for slow-request logging. |
| `FRONTEND_URL` | No | Config | Runtime | `""` | Legacy property in `application.yml` (`app.frontend-url`); currently unused in Java code (CORS uses `CORS_ALLOWED_ORIGINS`). |

### One-Time Admin & Initial School Bootstrap Variables (Render)

When all 6 variables are set on an empty database, `AdminBootstrapService` automatically creates the initial school, principal profile, primary domain, admin user, and SHA-256 gateway credential digest on startup. Remove these variables after initial provisioning is complete:

| Variable | Required | Classification | Phase | Default | Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `ADMIN_INITIAL_EMAIL` | One-time | Server Secret | Runtime | `""` | Initial principal email for `AdminBootstrapService`. |
| `ADMIN_INITIAL_PASSWORD` | One-time | Server Secret | Runtime | `""` | Initial principal password (BCrypt-hashed; `mustChangePassword=true`). |
| `ADMIN_INITIAL_SCHOOL_SLUG` | One-time | Config | Runtime | `""` | Target school slug (e.g. `dhadhana`). |
| `INITIAL_SCHOOL_NAME` | One-time | Config | Runtime | `""` | Display name for auto-created initial school. |
| `INITIAL_SCHOOL_HOSTNAME` | One-time | Config | Runtime | `""` | Primary hostname without scheme (e.g. `dhadhana-school-pages.pages.dev`). |
| `PORTAL_GATEWAY_TOKEN` | One-time (Render) | **Server Secret** | Runtime | `""` | 64-char hex token whose SHA-256 digest is registered in `school_gateway_credentials`. |

---

## 2. Frontend Build-Time Variables (Cloudflare Pages / GitHub Actions)

All `VITE_*` variables are **public** and baked into the static bundle at build time (`npm run build`). Changing any of them requires a new frontend build/deployment.

| Variable | Required | Classification | Phase | Example | Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `VITE_API_BASE_URL` | No | Public | Build | `""` (prod) / `http://localhost:8080` (local) | Optional API base URL override for local dev; leave empty in production for same-origin `/api/*` proxying via Pages Functions. |
| `VITE_UPLOAD_BASE_URL` | No | Public | Build | `""` | Optional upload base URL override (defaults to `VITE_API_BASE_URL`). |
| `VITE_SCHOOL_NAME` | Yes | Public | Build | `શ્રી ઢાંઢણા પ્રાથમિક શાળા` | School display name injected into `index.html` and UI. |
| `VITE_SCHOOL_LOGO` | Yes | Public | Build | `/school-logo.jpeg` | School logo URL/path injected into `index.html` and UI. |
| `VITE_ASSET_BASE_URL` | No | Public | Build | `https://ik.imagekit.io/dhadhana` | Base URL for static/media assets. |
| `VITE_TURNSTILE_SITE_KEY` | Yes (prod) | Public | Build | `0x4AAAAAAA...` | Public Cloudflare Turnstile site key matching the Pages hostname. |

---

## 3. Cloudflare Pages Functions Runtime Variables & Secrets

Configured in Cloudflare Pages (`Settings -> Environment variables`) or `frontend/wrangler.toml` (note: `BACKEND_ORIGIN` is `""` by default in `wrangler.toml` and must be set in the Cloudflare Pages dashboard or `wrangler.toml` before deployment):

| Variable | Required | Classification | Phase | Example | Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `BACKEND_ORIGIN` | Yes | Config | Runtime | `https://school-platform-gxrt.onrender.com` | Upstream Render backend origin URL. |
| `SCHOOL_SLUG` | Yes | Config | Runtime | `dhadhana` | School slug for this Pages deployment. |
| `PORTAL_GATEWAY_TOKEN` | Yes | **Encrypted Secret** | Runtime | `<random-256-bit-hex>` | Shared gateway token injected as `X-Portal-Gateway-Token`. Fails closed (HTTP 500) if missing. |

---

## 4. GitHub Actions Deployment Secrets & Variables

Used only by manual `workflow_dispatch` workflows (`.github/workflows/deploy-frontend.yml` and `deploy-backend.yml`):

| Name | Type | Workflow | Purpose |
| :--- | :--- | :--- | :--- |
| `CLOUDFLARE_API_TOKEN` | Secret | `deploy-frontend.yml` | Cloudflare API token with `Cloudflare Pages:Edit`. |
| `CLOUDFLARE_ACCOUNT_ID` | Secret | `deploy-frontend.yml` | Cloudflare account ID. |
| `VITE_TURNSTILE_SITE_KEY` | Secret | `deploy-frontend.yml` | Public Turnstile site key passed at build time. |
| `VITE_SCHOOL_NAME` | Variable | `deploy-frontend.yml` | School display name passed at build time. |
| `VITE_SCHOOL_LOGO` | Variable | `deploy-frontend.yml` | School logo URL passed at build time. |
| `VITE_ASSET_BASE_URL` | Variable | `deploy-frontend.yml` | Public media CDN base URL passed at build time. |
| `RENDER_DEPLOY_HOOK_URL` | Secret | `deploy-backend.yml` | Render deploy hook URL (scoped per `staging` / `production` environment). |
