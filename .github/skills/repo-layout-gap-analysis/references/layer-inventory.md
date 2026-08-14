# Layer Inventory — Training Repo vs Monorepo

Verified structure for agents working in this repository. Paths marked **missing** are documented in skills/CI but not implemented here.

---

## 1. `shared/` layer

### `shared/index.ts` exports

| Export | File | Status |
|--------|------|--------|
| `./domain/generic.constants` | `shared/domain/generic.constants.ts` | Exists |
| `./domain/tags` | `shared/domain/tags.ts` | Exists |
| `./domain/qe-api-environment` | `shared/domain/qe-api-environment.ts` | Exists |
| `./services/databricks` | `shared/services/databricks.ts` | Exists |
| `./utils/format-currency` | `shared/utils/format-currency.ts` | Exists |

### `shared/domain/`

| File | Purpose | Status |
|------|---------|--------|
| `generic.constants.ts` | `DateFormat`, `RelCodes`, coverage date formats | Exists |
| `tags.ts` | Global tags (`Tags.CLAIMS` = `"@claims"`) | Exists |
| `qe-api-environment.ts` | `getQeApiEnvironmentBaseUrl` | Exists |
| `index.ts` | Re-exports above | Exists |
| `directory/consumer-codes.ts` | Consumer codes | **Missing** |
| `directory/geolocation/` | Geolocation helpers | **Missing** |

### Other `shared/` assets

| Path | Status | Notes |
|------|--------|-------|
| `shared/fixtures/directory/test-users.ts` | Exists | Directory SSO IDs only; no claims users |
| `shared/services/testmu-setup.ts` | Exists | LambdaTest `test.extend` wrapper |
| `shared/services/login.ts` | Stub | Throws until `ui/` auth added |
| `shared/services/index.ts` | Exists | Re-exports testmu-setup only |
| `shared/reporters/*` | Exists | Teams, JSON, AI reporters |
| `shared/services/databricks.ts` | Exists | Uses `dayjs` |

---

## 2. Auth

| Expected (monorepo) | In this repo |
|---------------------|--------------|
| `ui/support/domain/auth/auth0-login.ts` | **Missing** — no `ui/` |
| `api/support/shared/auth/my-cigna-auth0.ts` | **Exists** — `getAuth0AccessToken()` |
| `shared/services/login.ts` | Stub — `login()` throws |
| `api/support/shared/utils/qe-disable-mfa.ts` | Exists |

Env files (local only, do not commit): `api/configs/.env`, `.env.sit`, `.env.dev`, `.env.local`.

---

## 3. `api/` layer

### Implemented (claims — medical)

```
api/
├── configs/
│   ├── playwright.api.config.ts
│   └── .env.*                    # local env (gitignored)
├── fixtures/
│   └── claims/
│       ├── data-provider/claims-data-provider.ts
│       └── medical/summary-data-registry.ts
├── support/
│   ├── domain/
│   │   ├── claims/               # API clients, models, utils
│   │   └── iam/pbc/services/aws-gateway.ts
│   ├── fixtures/
│   │   └── claims/               # claims-api.fixtures, claims-utils.fixtures, index.ts
│   ├── shared/
│   │   ├── auth/                 # my-cigna-auth0.ts, constants.ts
│   │   ├── models/               # metadata, expected-outcome
│   │   └── utils/                # metadata-validator, qe-disable-mfa
│   └── setup/                    # global-setup, global-teardown, pbc-env-aliases
└── tests/
    └── claims/medical/medical-summary.spec.ts
```

### Missing (per domain-map / monorepo)

| Expected path | Status |
|---------------|--------|
| `api/tests/ci-smoke/claims.spec.ts` | Missing |
| `api/tests/claims/user-profile/claim-user-profile.spec.ts` | Missing |
| `api/fixtures/ci-smoke/data-registry.ts` | Missing |
| `api/support/domain/coverages/` | Missing |
| `api/support/domain/directory/` | Missing |
| `api/support/domain/iam/` (beyond pbc gateway) | Missing |
| `api/support/domain/rx/` | Missing |
| `api/support/domain/accounts/` | Missing |
| `api/support/domain/wellness/` | Missing |

---

## 4. `ui/` layer

**Entire `ui/` tree is missing.** Only templates exist:

`.github/skills/new-functionality/templates/ui/`

No `ui/tests/`, `ui/support/domain/`, or `ui/support/fixtures/` in source.

---

## 5. Fixture patterns

### What exists

| Pattern | Location | Notes |
|---------|----------|-------|
| Direct Playwright test | `tests/**/*.spec.{js,ts}` | No domain fixtures |
| Simple POM | `pages/login.js` | Used by demo specs |
| Directory test users | `shared/fixtures/directory/test-users.ts` | Directory only |
| Cloud test.extend | `shared/services/testmu-setup.ts` | LT page fixture |
| Claims API fixtures | `api/support/fixtures/claims/` | `getClaimsApi`, utils |
| Basic API tutorial | `tests/api-test/*.spec.js` | Raw `request` fixture |

### Monorepo pattern (templates)

```
api/support/fixtures/<domain>/
  <domain>.fixtures.ts    → get<Domain>Api(userName) via Auth0 token
  index.ts                → test = base.extend<DomainFixtures>(...)

api/support/domain/<domain>/
  services/<domain>-api.ts
  models/*.ts

api/fixtures/<domain>/
  data-registry.ts
  data-provider/*.ts
```

Source: `.github/skills/new-functionality/templates/api/`

---

## 6. `@shared` import paths

| Aspect | Status |
|--------|--------|
| `tsconfig.json` paths | Configured: `"@shared/*": ["shared/*"]` |
| Used in source | Yes — e.g. `api/tests/claims/medical/medical-summary.spec.ts` imports `@shared/domain/tags` |
| Playwright resolution | TypeScript only; use relative imports if runtime resolution fails |

---

## 7. Claims API — gap summary

| Item | Status |
|------|--------|
| `Tags.CLAIMS` | Exists |
| Claims test users in `shared/fixtures/` | Missing |
| Auth0 token helper | Exists (`api/support/shared/auth/`) |
| `@shared` alias | Configured |
| Claims fixture stack | Partial (medical summary only) |
| CI smoke claims spec | Missing |
| User-profile claims spec | Missing |
| `DIGITAL_GATEWAY_URL` env | In `api/configs/.env.*` (local) |

---

## 8. Test commands

| Layer | Command |
|-------|---------|
| UI demos | `npm run test:ui:sit -- tests/demo/login.spec.js` |
| API tutorials | `npm run test:api:sit -- tests/api-test/get_api.spec.js` |
| Domain API (claims) | `npm run test:api:sit -- api/tests/claims/medical/medical-summary.spec.ts` |

Always unset `PLAYWRIGHT_BROWSERS_PATH` on Windows before runs (see `.cursor/rules/playwright-test-execution.mdc`).
