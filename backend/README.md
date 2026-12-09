# Backend — Rorfost School Platform

The backend is a Java 21 / Spring Boot 4.x Maven modular monolith providing REST APIs, relational persistence via PostgreSQL, JDBC-backed principal sessions, BCrypt authentication, CSRF/CORS/security-header controls, audit logging, request IDs, and an ImageKit-backed object-storage abstraction.

## Architecture

- Multi-tenant modular monolith serving multiple schools on a shared Render backend.
- Request-scoped `TenantContext` populated by `GatewayCredentialAuthenticationFilter` (`X-Portal-Gateway-Token` SHA-256 verification).
- Strict `school_id` isolation across all domain services, repositories, and child entity relationships.
- Database: PostgreSQL (Neon) with shared schema and append-only Flyway migrations (`V1–V30`).
- Storage: ImageKit with school-partitioned directory prefixes (`schools/<school-uuid>/...`).
- Feature enforcement: School-level feature flags via `com.rorfost.schoolportal.featureflag` (`FeatureAccessPolicy`).

## Commands

```bash
# Run locally with local profile
mvn spring-boot:run -Dspring-boot.run.profiles=local

# Run unit tests
mvn test

# Run full verification (including Testcontainers if Docker is active)
mvn verify

# Check and apply Spotless code style
mvn spotless:check
mvn spotless:apply
```

Use Java 21 as the supported baseline. Configuration uses environment variables with `.env.example` as a template.

## Package Boundaries

### Existing Core Packages
- `com.rorfost.schoolportal.common`: Configuration, security, exceptions, and ImageKit storage abstraction.
- `com.rorfost.schoolportal.auth`: Principal authentication, session restore, password lifecycle, and login rate limiting.
- `com.rorfost.schoolportal.school`: School branding, principal profile, settings, and visitor metrics.
- `com.rorfost.schoolportal.academic`: Academic years, standards, subjects, standard-subject mappings, and student roster.
- `com.rorfost.schoolportal.assessment`: Annual and Ekam Kasoti examination results, marksheet calculation, and presentation settings.
- `com.rorfost.schoolportal.content`: Notices, study materials, photo gallery, and official downloads.
- `com.rorfost.schoolportal.dashboard`: Administrative summary and metrics aggregation.
- `com.rorfost.schoolportal.audit`: Append-only administrative event logging.

### Multi-Tenant Packages
- `com.rorfost.schoolportal.tenant`: Tenant context holder, gateway credential entity, repository, and filter.
- `com.rorfost.schoolportal.featureflag`: School feature entity, registry, service, and endpoint enforcement.
