# Domain Map

Reference for Step 2 and Step 3 of the workflow. Use this table to know exactly where to look for each domain — do NOT invent alternative paths.

> **Verified against the actual repo structure on 2026-03-18.**

---

## Domain File Locations

| Domain keyword | Spec files | Support domain path | Fixture data |
|----------------|------------|---------------------|--------------|
| `claims` | `api/tests/ci-smoke/claims.spec.ts`<br>`api/tests/claims/user-profile/claim-user-profile.spec.ts` | `api/support/domain/claims/` | `api/fixtures/ci-smoke/data-registry.ts`<br>`api/fixtures/claims/user-profile/data-registry.ts` |
| `coverages` / `coverage` | `api/tests/ci-smoke/coverage.spec.ts`<br>`api/tests/coverages/coverage-profile/`<br>`api/tests/coverages/medical/` | `api/support/domain/coverages/` | `api/fixtures/ci-smoke/data-registry.ts`<br>`api/fixtures/coverages/authorization/data-registry.ts`<br>`api/fixtures/coverages/medical/data-registry.ts` |
| `id-cards` / `idcards` | `api/tests/ci-smoke/id-cards.spec.ts`<br>`api/tests/coverages/id-cards/` | `api/support/domain/coverages/common/id-cards-api.ts` | `api/fixtures/ci-smoke/data-registry.ts`<br>`api/fixtures/coverages/id-cards/data-registry.ts` |
| `directory` / `clearity` | `api/tests/ci-smoke/directory.spec.ts`<br>`api/tests/directory/clearity/` | `api/support/domain/directory/`<br>`shared/domain/directory/` *(geolocation only)* | `api/fixtures/ci-smoke/data-registry.ts`<br>`api/fixtures/directory/clearity/` *(empty — check shared)*<br>`shared/fixtures/directory/test-users.ts` |
| `iam` | `api/tests/ci-smoke/iam.spec.ts` | `api/support/domain/iam/` | `api/fixtures/ci-smoke/data-registry.ts` |
| `rx` | `api/tests/ci-smoke/rx.spec.ts` | `api/support/domain/rx/` | `api/fixtures/ci-smoke/data-registry.ts` |
| `accounts` | `api/tests/ci-smoke/accounts.spec.ts` | `api/support/domain/accounts/` | `api/fixtures/ci-smoke/data-registry.ts` |
| `wellness` | `api/tests/ci-smoke/wellness.spec.ts` | `api/support/domain/wellness/` | `api/fixtures/ci-smoke/data-registry.ts` |

> **Note:** `api/support/domain/` is singular — NOT `api/support/domains/`.

---

## Smoke Tags {#smoke-tags}

Most specs declare tags using the `Tags` constant imported from `api/support/shared/utils/tags`. The raw string values are:

| Tags constant | Raw string | Domain |
|---------------|------------|--------|
| `Tags.CLAIMS` | `@claims` | Claims |
| `Tags.USER_PROFILE` | `@user-profile` | Claims user profile |
| `Tags.COVERAGES` | `@coverages` | Coverages |
| `Tags.IDCARD` | `@idcard` | ID Cards (note: one ci-smoke spec also uses hardcoded `@id-cards`) |
| `Tags.MEDICAL` | `@medical` | Medical |
| `Tags.PROGYNY` | `@progyny` | Progyny |
| `Tags.DIRECTORY` | `@directory` | Directory |
| `Tags.IAM` | `@iam` | IAM |
| `Tags.RX` | `@rx` | Rx / Prescriptions |
| `Tags.ACCOUNTS` | `@accounts` | Spending Accounts |
| `Tags.WELLNESS` | `@wellness` | Wellness |
| `Tags.SMOKE` | `@smoke` | Cross-domain smoke |
