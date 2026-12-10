# Rorfost School Platform

A reusable, Gujarati-first school portal and focused principal administration panel for primary and secondary schools. Intentionally built as a secure, multi-tenant modular monolith rather than a heavyweight ERP.

- **Product:** Rorfost School Platform (`v1.0.0`)
- **Reference School:** Kamboi Primary School (https://kamboi-school.pages.dev)

---

## Architecture Overview

Each school receives its own isolated **Cloudflare Pages** deployment (`frontend/`) with a **Pages Functions** API gateway (`frontend/functions/api/[[catchall]].ts`). All school portals share a single **Spring Boot** backend on **Render** and a single **Neon PostgreSQL** database with strict `school_id` row-level isolation.

```mermaid
flowchart LR
    Browser["Browser (Student / Public / Principal)"]
    Pages["Cloudflare Pages\n(Static SPA + Pages Functions)"]
    Render["Render Web Service\n(Spring Boot 4 / Java 21)"]
    Neon["Neon PostgreSQL\n(Flyway V1–V30)"]
    ImageKit["ImageKit\n(School-Scoped Media)"]
    Turnstile["Cloudflare Turnstile\n(Siteverify)"]

    Browser -->|"HTTPS (Same-Origin /api/*)"| Pages
    Pages -->|"HTTPS + X-Portal-Gateway-Token\n+ X-Portal-Client-IP"| Render
    Render -->|"JDBC (SSL)"| Neon
    Render -->|"Media Upload / Delete"| ImageKit
    Render -->|"Token Verification"| Turnstile
```

### Multi-Tenancy & Isolation Model

- **Gateway Authentication:** Each Cloudflare Pages deployment holds an encrypted `PORTAL_GATEWAY_TOKEN` runtime secret. The Pages Function strips client-supplied forwarding/tenant headers and injects `X-Portal-Gateway-Token`.
- **Verified Tenant Context:** The backend `GatewayCredentialAuthenticationFilter` hashes the token with SHA-256, validates it against `school_gateway_credentials`, and binds an immutable `TenantContext` (`schoolId`, `schoolSlug`) for the request.
- **Session-Tenant Binding:** Principal sessions (`spring-session-jdbc`) are bound to `PrincipalSession.schoolId == TenantContext.schoolId` via `AdminSessionTenantBindingFilter`.
- **Database & Media Isolation:** All domain queries, mutations, and ImageKit object keys (`schools/<school-uuid>/...`) are strictly scoped by `school_id`.
- **Feature Flags:** Per-school feature toggles (`school_features`) are enforced server-side by `FeatureAccessPolicy`.

---

## Key Capabilities

### Public Portal
- Gujarati-first, mobile-friendly school profile, principal's desk, notices, photo gallery, downloads, and contact page.
- **Student Corner:** Published study materials, notices, downloads, and client-side School Tools.
- **Examination Results:** Public exam result lookup protected by Cloudflare Turnstile (`exam_result_lookup`), `Cache-Control: no-store`, and single-page A4 print layout.

### Principal Administration Panel
- Session-based authentication (`SESSION` cookie), CSRF protection (`X-XSRF-TOKEN`), login rate limiting, Turnstile verification (`admin_login`), and mandatory initial password change.
- School settings and principal profile management.
- Academic configuration: academic years, standards, classes, subjects, and standard-subject mappings.
- Results & marks: Excel workbook import and draft/publish lifecycle management.
- Content management: notices, study materials, downloads, and gallery albums/images with cover selection and reordering.

---

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite 8, React Router 7, TanStack Query, React Hook Form, Zod, Tailwind CSS 4, Lucide icons.
- **Edge Gateway:** Cloudflare Pages & Cloudflare Pages Functions (`wrangler`).
- **Backend:** Java 21, Spring Boot 4.0.3, Maven, Spring Security, Spring Session JDBC, Spring Data JPA, Flyway, Apache POI, ImageKit Java SDK, Spring Boot Actuator.
- **Database:** PostgreSQL 16 (Neon in production; Docker Compose locally).
- **Bot Protection:** Cloudflare Turnstile.

---

## Repository Structure

```text
frontend/       React/Vite SPA and Cloudflare Pages Functions (/api/* proxy & edge cache)
backend/        Spring Boot modular monolith and Flyway migrations (V1–V30)
docs/           Product, architecture, engineering, data, and operations documentation
scripts/        Performance budget and verification scripts
.github/        CI pipeline, manual deployment workflows, and issue/PR templates
```

---

## Local Development

**Prerequisites:** Node.js `>=24.21.0`, Java 21, Maven 3.9+, Docker.

1. **Start local PostgreSQL:**
   ```bash
   docker compose up -d
   ```
2. **Configure environment variables:**
   - Copy `frontend/.env.example` to `frontend/.env.local` and `frontend/.dev.vars.example` to `frontend/.dev.vars` (optional for Pages dev).
   - See [`docs/operations/ENVIRONMENT_VARIABLES.md`](docs/operations/ENVIRONMENT_VARIABLES.md) and [`docs/operations/LOCAL_DEVELOPMENT.md`](docs/operations/LOCAL_DEVELOPMENT.md).
3. **Start the backend:**
   ```bash
   cd backend
   mvn spring-boot:run -Dspring-boot.run.profiles=local
   ```
4. **Start the frontend:**
   ```bash
   cd frontend
   npm ci
   npm run dev
   ```

---

## Test & Build Commands

### Backend (`backend/`)
```bash
# Unit tests (no Docker required)
mvn -B test "-Dtest=!*IntegrationTest" "-Dspotless.check.skip=true"

# Full verification including Testcontainers integration tests (requires Docker)
mvn -B verify
```

### Frontend (`frontend/`)
```bash
npm run format:check
npm run lint
npm run typecheck
npm run test
npm run build
node ../scripts/perf/verify_build_budget.js
```

---

## Production Deployment & School Onboarding

Production deployments are owner-controlled via Cloudflare Pages Git integration (or manual `workflow_dispatch` in `.github/workflows/deploy-frontend.yml` and `.github/workflows/deploy-backend.yml`).

- **Initial Production Setup:** [`docs/operations/PAGES_DEPLOYMENT_GUIDE.md`](docs/operations/PAGES_DEPLOYMENT_GUIDE.md)
- **Fresh Deployment Runbook:** [`docs/operations/FRESH_DEPLOYMENT_RUNBOOK.md`](docs/operations/FRESH_DEPLOYMENT_RUNBOOK.md)
- **Environment Variables:** [`docs/operations/ENVIRONMENT_VARIABLES.md`](docs/operations/ENVIRONMENT_VARIABLES.md)
- **Onboarding Additional Schools:** [`docs/operations/TENANT_ROLLOUT.md`](docs/operations/TENANT_ROLLOUT.md)

---

## Known Limitations

- **Cloudflare Edge Rate Limiting:** Currently disabled in `frontend/wrangler.toml` (no `[[ratelimits]]` bindings). Backend login rate limiting protects `/api/v1/admin/auth/login`; Cloudflare Turnstile protects public exam result lookups.
- **Public Result Lookup:** Public exam result lookup does not require a student PIN or account; Turnstile provides anti-bot protection rather than student-level authorization.
- **Free-Tier Hosting:** Render Free and Neon Free tiers have cold-start and connection-pool limits; no SLA or concurrency guarantee is implied without load-test evidence.

---

## Documentation Index

- **Release:** [`CHANGELOG.md`](CHANGELOG.md), [`SECURITY.md`](SECURITY.md), [`CONTRIBUTING.md`](CONTRIBUTING.md)
- **Operations:** [`PAGES_DEPLOYMENT_GUIDE.md`](docs/operations/PAGES_DEPLOYMENT_GUIDE.md), [`ENVIRONMENT_VARIABLES.md`](docs/operations/ENVIRONMENT_VARIABLES.md), [`BACKUP_RECOVERY.md`](docs/operations/BACKUP_RECOVERY.md), [`GATEWAY_CREDENTIALS.md`](docs/operations/GATEWAY_CREDENTIALS.md)
- **Engineering:** [`ARCHITECTURE.md`](docs/architecture/ARCHITECTURE.md), [`DATABASE.md`](docs/data/DATABASE.md), [`CODE_RULES.md`](docs/engineering/CODE_RULES.md), [`TESTING.md`](docs/engineering/TESTING.md)

---

## Security & Privacy

Never commit passwords, API tokens, private keys, session cookies, database credentials, or real student PII. Report vulnerabilities privately per [`SECURITY.md`](SECURITY.md).

## License & Copyright

This repository is publicly accessible for inspection and reference, **not** open source.
Copyright (c) 2026 Raj Patel and other identified contributors. All rights reserved. See [`LICENSE`](LICENSE) and [`NOTICE`](NOTICE).
