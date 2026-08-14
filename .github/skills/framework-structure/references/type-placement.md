# Type Placement — Framework Structure

Decision rules for interfaces, types, constants, helpers, utils, and services.

Placement tables: [placement-tables.md](placement-tables.md)

---

## Decision tree

Start at the top; first match wins.

```
Is it used only in one *.spec.ts and nowhere else?
  └─ YES → still do NOT define types in spec; use models/data-provider

Is it a concrete test row (ssoId, inputs, expected labels)?
  └─ UI  → interface in support/domain/<domain>/<sf>/models.ts
           rows in fixtures/<domain>/<sf>/data-registry.ts
  └─ API → interface in fixtures/<domain>/data-provider/*.ts
           rows in fixtures/<domain>/<sf>/data-registry.ts

Is it an API response / payload shape from the system under test?
  └─ interface in api/support/domain/<domain>/<sf>/models/*.ts

Is it an enum, label, endpoint path, or env key?
  └─ constants.ts (sub-feature, domain, or shared per scope)

Is it a locator string or selector factory?
  └─ selectors.ts or selectors/<page>.ts (UI only)

Does it call page.* or hold Page/Locator state?
  └─ {Feature}Utils class + fixture (UI)

Does it call request.* or hold APIRequestContext?
  └─ {Feature}API class in services/ (API)

Does it contain expect() on responses or page state?
  └─ utils/*-assertions.ts or method on utils class

Is it a pure function (no Page, no expect, no constants)?
  └─ *.helpers.ts

Does it wire Playwright fixtures (test.extend)?
  └─ support/fixtures/<domain>/<sf>.fixtures.ts → merged in index.ts
```

---

## UI vs API scenario / response types

| Artifact | UI | API |
|----------|----|-----|
| Scenario row interface | `ui/support/domain/<domain>/<sf>/models.ts` | `api/fixtures/<domain>/data-provider/<name>.ts` |
| Concrete rows | `ui/fixtures/<domain>/<sf>/data-registry.ts` | `api/fixtures/<domain>/<sf>/data-registry.ts` |
| API response body | N/A | `api/support/domain/<domain>/<sf>/models/*.ts` |
| Fixture `DataSet` wrapper | Rare (UI registries export arrays directly) | `api/fixtures/<domain>/data-provider/*.ts` |
| CMS merge types | `models.ts` or `*-cms-helpers.ts` return types | N/A |

---

## `interface` vs `type` rules

| Construct | Use |
|-----------|-----|
| `interface Scenario { ssoId: string; ... }` | Test row shapes, API responses, service payloads |
| `interface M2MParityScenario extends BaseRow { ... }` | API data-provider rows |
| `type EapType = typeof EapTypeEnum[keyof typeof EapTypeEnum]` | Derived from const enum object |
| `type ParityAssertFn = (r: Response) => void` | Function type alias |
| `type Status = 'FULL' \| 'LITE'` | Small primitive unions only |
| ~~`type Foo = { bar: string }`~~ | **Reject** — use `interface Foo` |

---

## `models.ts` — belongs / does not belong

### Belongs

- `export interface EapHealthTopicsScenario { ssoId: string; eapType: EapType; ... }`
- `export interface CopayAtAGlanceScenario { ssoId: string; planType: string; ... }`
- Types referenced by both `data-registry.ts` and `utils.ts`
- Narrow helper result shapes used across files in the sub-feature

### Does not belong

- Concrete row values (`ssoId: '12345'`)
- Locator strings
- `expect()` calls
- HTTP request logic
- Constants (`export const LABEL = '...'` → `constants.ts`)

---

## `constants.ts` — belongs / does not belong

### Belongs

- `export enum EapType { FULL = 'FULL', LITE = 'LITE' }`
- `export const ENDPOINTS = { parity: '/api/v1/...' } as const`
- CMS key enums when page intercepts `ContentJSON`
- Display labels that are **not** resolved from CMS at runtime
- `process.env` key names as named exports

### Does not belong

- Scenario row data
- Functions (including arrow functions returning constants)
- `interface` / `type` definitions (→ `models.ts`)
- Hardcoded CMS display copy when intercept provides content (→ CMS helpers)

---

## `*.helpers.ts` — belongs / does not belong

### Belongs

- `export function formatCopayLabel(amount: number): string`
- `export function buildQueryParams(filters: FilterInput): string`
- Pure data transforms with no side effects
- Static parsers for fixture strings

### Does not belong

- `Page`, `Locator`, `APIRequestContext`
- `expect()` — move to utils class or `*-assertions.ts`
- Constants — move to `constants.ts`
- `async` network or DOM calls

---

## Coverages-specific rules

### UI (EAP example)

| File | Role |
|------|------|
| `ui/support/domain/coverages/eap/models.ts` | `EapHealthTopicsScenario` interface |
| `ui/fixtures/coverages/eap/data-registry.ts` | `eapHealthTopicsScenarios` array |
| `ui/support/domain/coverages/eap/constants.ts` | `EapType` enum |
| `ui/support/domain/coverages/eap/selectors.ts` | Locators |
| `ui/support/domain/coverages/eap/utils.ts` | `EapUtils` class |
| `ui/support/fixtures/coverages/eap.fixtures.ts` | `eapUtils` fixture key |

### API (M2M parity example)

| File | Role |
|------|------|
| `api/fixtures/coverages/data-provider/coverage-data-provider.ts` | `M2MParityScenario`, `M2MParityDataSet` |
| `api/fixtures/coverages/authorization/m2m-parity-data-registry.ts` | Concrete parity rows |
| `api/support/domain/coverages/coverage-profile/models/m2m-parity-models.ts` | `ParityResponse` interface |
| `api/support/domain/coverages/coverage-profile/services/m2m-parity-api.ts` | `M2MParityApiService` |
| `api/support/domain/coverages/coverage-profile/utils/m2m-parity-utils.ts` | `assertParityResponse()` |

---

## Clearity medical sub-feature file set (Pattern B)

```
ui/support/domain/directory/clearity/medical/
├── constants.ts
├── models.ts                          # ClearityMedicalScenario
├── selectors/
│   ├── landing.ts
│   └── results.ts
├── clearity-medical-utils.ts            # ClearityMedicalUtils
└── clearity-medical.helpers.ts

ui/fixtures/directory/clearity/medical/data-registry.ts
ui/support/fixtures/directory/clearity-medical.fixtures.ts
ui/tests/directory/clearity/clearity-medical.spec.ts
```

Split rule: when a sub-feature grows beyond ~3 pages, use `selectors/<page>.ts` subfolder (Pattern B) rather than one large `selectors.ts`.

---

## `data-registry.ts` re-export pattern

**Preferred:** consumers import types from `models.ts` directly.

```ts
// ui/fixtures/coverages/eap/data-registry.ts
import type { EapHealthTopicsScenario } from '../../../support/domain/coverages/eap/models';
import { EapType } from '../../../support/domain/coverages/eap/constants';

export const eapHealthTopicsScenarios: EapHealthTopicsScenario[] = [
  { ssoId: process.env.EAP_FULL_SSO!, eapType: EapType.FULL, /* ... */ },
  { ssoId: process.env.EAP_LITE_SSO!, eapType: EapType.LITE, /* ... */ },
];
```

Avoid `export type { EapHealthTopicsScenario }` re-exports unless an existing domain barrel requires it.

```ts
// api/fixtures/coverages/authorization/m2m-parity-data-registry.ts
import type { M2MParityScenario } from '../data-provider/coverage-data-provider';

export const m2mParityScenarios: M2MParityScenario[] = [
  { ssoId: '...', expectedStatus: 200, /* ... */ },
];
```

---

## API utils vs services vs assertions

| Concern | File | Export style |
|---------|------|--------------|
| HTTP GET/POST/PUT | `services/*-api.ts` | `class FooAPI { async getX(): Promise<Response> }` |
| Response field validation | `utils/*-utils.ts` or `*-assertions.ts` | `export function assertFooResponse(body: FooResponse): void` |
| Request body builders | `utils/*-utils.ts` or `*.helpers.ts` | Pure `export function buildFooPayload(...)` |
| Token / auth header | `api/support/shared/auth/` or service base class | Shared, not per spec |
| DB / metadata side effects | `utils/qe-helpers.ts` or `support/shared/utils/` | Exported functions |

**Rule:** Services fetch; utils assert and transform. Never `request.get` in utils files.
