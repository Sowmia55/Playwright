# Layer Map — my-cigna-automation

## Repository top level

```
my-cigna-automation/
├── api/              API Playwright layer
├── ui/               UI Playwright layer
├── shared/           Cross-layer (tags, reporters, testmu-setup, services)
├── playwright.config.ts
└── package.json
```

Each of `api/` and `ui/` repeats:

```
<layer>/
├── configs/              playwright config, .env, hyperexecute yaml
├── tests/<domain>/       *.spec.ts only (thin orchestration)
├── fixtures/<domain>/    static test data + data-provider interfaces (API)
└── support/
    ├── domain/<domain>/  business logic (selectors, utils, services, models)
    ├── fixtures/<domain>/ Playwright test.extend wiring
    ├── shared/           layer-local constants, auth, utils
    ├── helpers/          UI-only cross-cutting helpers (navigation, popups)
    └── setup/            global setup / teardown (UI)
```

---

## Data flow (UI example — coverages / EAP)

```
spec.ts
├── test                     <- support/fixtures/coverages/index.ts
├── login                    <- support/domain/auth/auth0-login.ts
├── navigate                 <- support/helpers/navigation.ts
├── eapHealthTopicsScenario  <- fixtures/coverages/eap/data-registry.ts
└── { eapUtils }             <- support/domain/coverages/eap/utils.ts
                                (wired by eap.fixtures.ts)
     │
     ├── selectors.ts
     ├── constants.ts
     ├── models.ts           <- scenario interfaces
     └── *.helpers.ts        <- pure transforms
```

---

## Data flow (API example — coverages / M2M parity)

```
spec.ts
├── test                     <- support/fixtures/coverages/index.ts
├── M2MParityDataSet         <- fixtures/coverages/authorization/m2m-parity-data-registry.ts
│   └── M2MParityScenario    <- fixtures/coverages/data-provider/coverage-data-provider.ts
├── getM2MParityApi          <- support/fixtures/coverages/...
│   └── M2MParityApiService  <- support/domain/coverages/coverage-profile/services/
└── assertParityResponse     <- support/domain/coverages/coverage-profile/utils/
    └── ParityResponse       <- support/domain/.../models/m2m-parity-models.ts
```

---

## Data flow (API example — RX payment methods)

```
spec.ts
├── test                                   <- support/fixtures/rx/index.ts
├── scenarioData                           <- fixtures/rx/.../data-registry.ts
├── getPaymentMethodsApi                   <- services/
└── validateCardVerificationFailedMetadata() <- support/domain/rx/utils/payment-method-utils.ts
```

---

## Layer-local shared (`api/support/shared/`, `ui/support/shared/`)

| Path | Purpose |
|------|---------|
| `api/support/shared/auth/` | `getAuthToken()`, token retrieval |
| `api/support/shared/constants/` | Cross-domain dates, DB queries, shared endpoints |
| `api/support/shared/utils/` | Metadata validator, QE helpers |
| `ui/support/shared/constants/` | `DeepLinks`, `APIEndpoints`, `ContentJSON` |
| `ui/support/helpers/` | `navigation.ts`, `cms-content.ts`, `home-popups.ts` |

---

## Repo shared layer (`shared/`)

| Path | Purpose |
|------|---------|
| `shared/domain/tags.ts` | `@coverages`, `@eap`, `@rx`, etc. |
| `shared/services/testmu-setup.ts` | Base `test` for UI fixtures |
| `shared/domain/generic.constants.ts` | Cross-domain enums (ProductTypes, RelCodes, …) |
| `shared/fixtures/directory/test-users.ts` | Canonical test user IDs |
| `shared/domain/directory/geolocation/` | `GeoLocationAPI` — used by API + sometimes UI |
| `shared/reporters/` | Custom Playwright reporters |
| `shared/scripts/` | `run-tests.js`, CI helpers |

Import via `@shared/...` only. Never duplicate tags or testmu base in domain code.

---

## Fixtures data-provider (API)

Cross-sub-feature dataset interfaces live under fixtures, not support/domain:

```
api/fixtures/coverages/data-provider/coverage-data-provider.ts   <- M2MParityScenario, DataSet
api/fixtures/directory/data-provider/directory-data-provider.ts  <- ClearityDataSet, GeoLocationRow
```

Concrete rows import those interfaces:

```
api/fixtures/coverages/authorization/m2m-parity-data-registry.ts
api/fixtures/directory/clearity/data-registry.ts
```

---

## Domain list (tests/)

**API:** accounts, claims, coverages, dashboard, directory, federations, iam, profile, rx, spending-accounts, wellness, ci-smoke

**UI:** accounts, claims, coverages, dashboard, directory, iam, rx, wellness, ui-evernorth, ai-chat, Accessibility

UI and API coverage per sub-feature is **not symmetric** — add only the layer the user needs.
