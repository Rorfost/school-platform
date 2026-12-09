# Multi-Tenant Onboarding & Rollout Checklist

This runbook outlines the operational checklist for onboarding new schools onto the multi-tenant **Rorfost School Platform** (Cloudflare Pages + Render + Neon PostgreSQL).

## New-School Onboarding Sequence

| Stage | Focus Area | Mandatory Gate |
|---|---|---|
| **1. Provision Tenant** | Run `TenantProvisioningService` (`provisioning` profile) to create school, domain mapping, initial principal, and `PORTAL_GATEWAY_TOKEN` | Gateway token SHA-256 digest stored; plaintext saved securely |
| **2. Configure Pages** | Create Cloudflare Pages project, set `VITE_*` build vars, `BACKEND_ORIGIN`, `SCHOOL_SLUG`, and encrypted `PORTAL_GATEWAY_TOKEN` secret | `npm run build` & Pages Functions deploy succeed |
| **3. Configure Turnstile & CORS** | Add Pages hostname to Turnstile widget, `TURNSTILE_EXPECTED_HOSTNAMES`, and `CORS_ALLOWED_ORIGINS` on Render | Public result lookup and admin login pass Turnstile verification |
| **4. Smoke & Isolation Check** | Verify public portal, principal login, password change, and cross-tenant isolation | School A cannot access School B data |

## Mandatory Human Gates

1. **Auto-Deploy Freeze:** Prior to any deployment-impacting push, verify Render Auto-Deploy is OFF and Cloudflare production builds are detached or set to non-promoting commands.
2. **Data Privacy Guard:** No production database dumps, real student PII, or credentials may be loaded into AI tooling or committed to repository tracking.
3. **Gateway Verification:** Never activate a shared tenant database without verified gateway authentication and strict data isolation.
4. **Capacity & SLA Realism:** Free-tier limits (Render Free 750h/month, Neon Free compute/storage, Cloudflare 100k requests/day) are bounded; monitor resource utilization closely.

## Rollback Principles

- **Pre-cutover:** Immediate reversion to existing Render deployment commit and Aiven DB configuration.
- **Post-cutover (before writes):** Point Cloudflare Workers back to old backend/database.
- **Post-cutover (after writes):** Requires data reconciliation plan; never execute blind rollback that drops new school data.
