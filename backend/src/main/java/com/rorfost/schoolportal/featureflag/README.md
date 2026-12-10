# Feature Flag Architecture

## What is a Feature Flag?
A feature flag controls whether a platform module is enabled for a specific tenant school without requiring code changes or redeployment.

## Feature Registry (`FeatureKey`)
All supported features are registered in `com.rorfost.schoolportal.featureflag.domain.FeatureKey`:
- `GALLERY` ("Photo Gallery", default: `true`)
- `DOWNLOADS` ("Official Downloads", default: `true`)
- `EXAM_RESULTS` ("Examination Results & Marksheets", default: `true`)
- `TIMETABLE` ("Timetable Management", default: `false`)
- `ATTENDANCE` ("Student Attendance Tracking", default: `false`)

Only keys present in `FeatureKey` are allowlisted. Arbitrary or unknown feature keys are rejected.

## How Default Values & Initialization Work
- Feature overrides are stored per school in the `school_features` table `(school_id, feature_key, enabled)`.
- When `school_features` has no row for a `(school_id, feature_key)` pair (including newly provisioned schools or an empty `school_features` table), `FeatureFlagService` dynamically resolves the default from `FeatureKey.isDefaultEnabled()`.
- This avoids duplicating default rows for every school and ensures an empty `school_features` table never disables existing working features.

## Adding a New Feature
1. Add the new enum constant to `FeatureKey` with its display name and `defaultEnabled` value.
2. Add the matching key to `frontend/src/features/featureFlags/types.ts` and `defaults.ts`.
3. Enforce it on backend endpoints via `FeatureAccessPolicy` and on frontend routes/navigation via `FeatureRouteGuard` / `useFeatureFlags`.

## Enabling or Disabling a Feature
- Operators manage per-school overrides via `FeatureFlagService.setFeature(schoolId, featureKey, enabled, actorId)` (or the operator CLI).
- Overrides are persisted in `school_features`, audited in `audit_logs`, and immediately evict the school's entry in `FeatureFlagSnapshotCache`.

## Backend & Frontend Enforcement
- **Backend**: `FeatureAccessPolicy.requirePublicEnabled(schoolId, key)` and `requireAdminEnabled(schoolId, key)` block direct API access when a feature is disabled.
- **Frontend**: `PublicFeatureFlagController` (`GET /api/v1/public/features`) exposes resolved flags to the client. `FeatureRouteGuard` and navigation components hide or redirect disabled routes.
