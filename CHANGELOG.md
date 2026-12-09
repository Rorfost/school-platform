# Changelog

All notable changes to **Rorfost School Platform** are documented in this file.
This project adheres to [Semantic Versioning](https://semver.org/).

## [1.0.0] — Initial Production Release (Pending Owner Approval)

### Added
- **Multi-Tenant Architecture:** Shared Spring Boot 4 / Java 21 backend and PostgreSQL (Flyway V1–V30) with strict `school_id` row-level isolation across all public and administrative endpoints.
- **Cloudflare Pages + Functions Gateway:** Migrated frontend deployment from Cloudflare Workers to Cloudflare Pages (`frontend/functions/api/[[catchall]].ts`) with fail-closed `PORTAL_GATEWAY_TOKEN` injection, header sanitization, and tenant-scoped edge caching.
- **Cloudflare Turnstile Protection:** Server-side verification (`TurnstileVerificationService`) with action (`admin_login`, `exam_result_lookup`) and hostname validation, failing closed on missing/invalid tokens or upstream errors.
- **Principal Administration Panel:** Session-based authentication (`spring-session-jdbc`), CSRF protection (`X-XSRF-TOKEN`), login rate limiting, mandatory initial password change, and full CRUD for school profile, principal profile, notices, gallery albums/images, downloads, study materials, academic setup, and Excel exam result imports.
- **Feature Flags:** Database-backed per-school feature toggles (`school_features`) enforced by backend `FeatureAccessPolicy` with a bounded 30s snapshot cache.
- **Documentation & Runbooks:** Authoritative environment variable reference (`docs/operations/ENVIRONMENT_VARIABLES.md`), Cloudflare Pages deployment guide (`docs/operations/PAGES_DEPLOYMENT_GUIDE.md`), and fresh deployment runbook.

### Changed
- Standardized frontend deployment on Cloudflare Pages (`dhadhana-school-pages`) and removed legacy standalone Worker and Vercel configurations.
- Hardened CI pipeline (`.github/workflows/ci.yml`) with concurrency control, job timeouts, and Cloudflare Pages Functions compilation verification.

### Security
- Gateway credentials stored as SHA-256 digests in `school_gateway_credentials`; plaintext secrets are never persisted in the database or exposed to browser bundles.
- Admin sessions are bound to the verified request `TenantContext` via `AdminSessionTenantBindingFilter`.
- `Cache-Control: no-store` enforced on all `/api/v1/admin/**` and `/api/v1/public/exam-results` responses.

### Known Limitations
- **Cloudflare Edge Rate Limiting:** Disabled in `frontend/wrangler.toml` (no `[[ratelimits]]` bindings configured). Backend login rate limiting protects `/api/v1/admin/auth/login`; Turnstile protects public exam result lookups.
- **Public Result Lookup Policy:** Public exam result lookup does not require a student PIN or account; Turnstile provides anti-bot protection rather than student-level authorization.
- **Integration Tests:** Testcontainers-based integration tests (`DatabaseIntegrationTest`, `AuthenticationIntegrationTest`) require a running Docker daemon and were not executed locally in this environment (they run in GitHub Actions CI).
