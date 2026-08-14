# Placement Tables — Framework Structure

Sections 1–11. Repo topology and data-flow diagrams: [layer-map.md](layer-map.md).

---

## 1. Repository layers

| Layer | Path | Contains |
|-------|------|----------|
| **Tests** | `<layer>/tests/<domain>/` | `*.spec.ts` only — thin orchestration |
| **Static fixtures** | `<layer>/fixtures/<domain>/` | Concrete scenario rows, `data-registry.ts`, `*.scenarios.ts` |
| **Fixture wiring** | `<layer>/support/fixtures/<domain>/` | `test.extend`, `*.fixtures.ts`, domain `index.ts` |
| **Domain support** | `<layer>/support/domain/<domain>/` | Selectors, utils classes, services, models, constants |
| **Layer shared** | `<layer>/support/shared/`, `ui/support/helpers/` | Cross-domain auth, constants, navigation |
| **Repo shared** | `shared/` | Tags, testmu-setup, reporters, cross-layer APIs |

`<layer>` is `ui` or `api`.

---

## 2. UI vs API equivalent artifacts

| Concern | UI path | API path |
|---------|---------|----------|
| Spec | `ui/tests/<domain>/<sf>/<name>.spec.ts` | `api/tests/<domain>/<sf>/<name>.spec.ts` |
| Scenario interface (test row shape) | `ui/support/domain/<domain>/<sf>/models.ts` | `api/fixtures/<domain>/data-provider/*.ts` |
| Response / payload interface | N/A (UI) | `api/support/domain/<domain>/<sf>/models/*.ts` |
| Concrete scenario rows | `ui/fixtures/<domain>/<sf>/data-registry.ts` | `api/fixtures/<domain>/<sf>/data-registry.ts` or `*-data-registry.ts` |
| Selectors / locators | `selectors.ts`, `{feature}-selectors.ts` | N/A |
| Page interaction | `{Feature}Utils` class + fixture | N/A |
| HTTP client | N/A | `services/*-api.ts` (`{Feature}API` class) |
| Assertion helpers | Methods on utils class or `*-assertions.ts` | `utils/*-utils.ts`, `utils/*-assertions.ts` |
| Pure transforms | `*.helpers.ts` | `*.helpers.ts` |
| Constants | `constants.ts` or `constants/` | `constants.ts` or `constants/` |
| Fixture wiring | `ui/support/fixtures/<domain>/<sf>.fixtures.ts` | `api/support/fixtures/<domain>/<sf>.fixtures.ts` |
| Merged `test` export | `ui/support/fixtures/<domain>/index.ts` | `api/support/fixtures/<domain>/index.ts` |

---

## 3. Function/class export rules

| Export style | When to use | Example location |
|--------------|-------------|------------------|
| **Class** `{Feature}Utils` | UI page interaction (click, fill, navigate) | `ui/support/domain/coverages/eap/utils.ts` |
| **Class** `{Feature}API` | API HTTP calls | `api/support/domain/rx/services/payment-methods-api.ts` |
| **Exported function** `assert*` / `validate*` | Reusable assertions (API); grouped expects | `api/support/domain/coverages/.../utils/m2m-parity-utils.ts` |
| **Exported function** (pure) | Stateless transforms, no `Page`, no `expect` | `eap-health-topics.helpers.ts` |
| **Exported function** `login`, `navigate` | Cross-cutting UI helpers | `ui/support/helpers/navigation.ts`, `ui/support/domain/auth/` |
| **Enum / const object** | Labels, endpoints, CMS keys | `constants.ts` |
| **`interface`** | Object shapes for scenarios, responses | `models.ts` (UI), `data-provider.ts` / `models/` (API) |

**Cross-module rule:** If a function is used by more than one domain or sub-feature, export it standalone from `support/shared/utils/` or `shared/` — do not bury it inside a domain utils class.

---

## 4. `interface` vs `type`

| Use | Construct |
|-----|-----------|
| Object shapes (scenario, response, payload) | `export interface Foo { ... }` |
| Function signature alias | `export type Handler = (x: string) => void` |
| Union of primitives / string literals | `export type Status = 'active' \| 'inactive'` |
| Mapped / conditional / utility types | `export type PartialFoo = Partial<Foo>` |
| Re-export for convenience | `export type { Foo } from './models'` — only when consumers need it |

**Rule:** Never `export type Foo = { field: string }` when `interface Foo` is appropriate. Full decision tree: [type-placement.md](type-placement.md).

---

## 5. Spec allowed / forbidden

### Allowed in `*.spec.ts`

- `import { test }` from domain fixture `index.ts`
- `import { Tags }` from `@shared/domain/tags`
- `import type { Scenario }` from `models.ts` or data-provider (prefer registry import)
- `login(page, ssoId)`, `navigate(page, DeepLinks.X)` from shared helpers
- `registry.forEach(({ scenario }) => { test(...) })` data-driven loops
- Single one-off `expect()` when not reused elsewhere
- Fixture destructuring: `async ({ eapUtils, page }) =>`

### Forbidden in `*.spec.ts`

- Locator strings, `page.click`, `page.fill`, `expect(locator)`
- `export interface` / `export type`
- Global `const` URLs, endpoints, magic strings, bearer tokens
- `import { test } from '@playwright/test'` (UI — use domain fixture)
- Raw tag strings `{ tag: '@coverages' }` — use `Tags.COVERAGES`
- `request.get` / `request.post` (API — use service fixture)
- Multiple grouped `expect()` blocks (extract to utils)
- `new FeatureUtils(page)` in normal tests (use fixture injection)

---

## 6. When to extract `expect()`

| Situation | Action |
|-----------|--------|
| Single assertion, unique to one test | Keep inline in spec |
| 2+ related expects verifying one outcome | Move to `assert*` / `validate*` in utils |
| Same expect logic in 2+ specs | Export from `utils/*-assertions.ts` or utils class method |
| Expect on API response body fields | `assertParityResponse()` in API utils |
| Expect on CMS-resolved text | Utils class method using `resolveCmsText` |
| `expect` inside a loop over rows | Keep loop in spec; move per-row body to utils |

---

## 7. Constants placement

| Constant type | Location |
|---------------|----------|
| Sub-feature labels, endpoints, enums | `<layer>/support/domain/<domain>/<sf>/constants.ts` |
| Cross-sub-feature within domain | `<layer>/support/domain/<domain>/constants.ts` or `constants/` |
| Cross-domain (UI layer) | `ui/support/shared/constants/` |
| Cross-domain (API layer) | `api/support/shared/constants/` |
| Cross-layer (ProductTypes, RelCodes) | `shared/domain/generic.constants.ts` |
| Deep links | `ui/support/shared/constants/generic.constants.ts` (`DeepLinks`) |
| Env-specific base URLs | `*/configs/.env*` + `process.env.*` in constants or services |
| CMS content keys (when page intercepts ContentJSON) | `constants.ts` enum + `*-cms-helpers.ts` for resolution |

Never define constants in spec files, `*.helpers.ts`, or inline in utils methods.

---

## 8. Fixtures file naming

| File pattern | Purpose |
|--------------|---------|
| `data-registry.ts` | Concrete scenario rows for one sub-feature |
| `*-data-registry.ts` | Named registry when multiple registries in same folder (e.g. `m2m-parity-data-registry.ts`) |
| `*.scenarios.ts` | Alternate name used in some domains for scenario arrays |
| `data-provider/<domain>-data-provider.ts` | Shared dataset row interfaces for API domain |
| `data-provider/coverage-data-provider.ts` | Cross-sub-feature API interfaces |

**Rules:**

- `data-registry.ts` imports scenario interfaces from `models.ts` (UI) or `data-provider.ts` (API) — does not define them inline.
- No `fixtures/<domain>/<sf>/data-provider.ts` for a single sub-feature (API interfaces belong in domain-level `data-provider/`).

---

## 9. Layout patterns A / B

Inspect siblings in `support/domain/<domain>/` before creating files.

### Pattern A — flat sub-feature folder

```
support/domain/coverages/copay-at-a-glance/
├── constants.ts
├── models.ts
├── selectors.ts
├── utils.ts              # CopayAtAGlanceUtils
├── copay-at-a-glance.helpers.ts
└── index.ts
```

Use when sub-feature has one main page / flow and a small file set.

### Pattern B — nested page folders

```
support/domain/directory/clearity/
├── constants.ts
├── models.ts
├── index.ts
├── medical/
│   ├── constants.ts
│   ├── models.ts
│   ├── selectors/
│   │   ├── landing.ts
│   │   └── results.ts
│   ├── clearity-medical-utils.ts
│   └── clearity-medical.helpers.ts
└── behavioral/
    └── ...
```

Use when sub-feature has multiple distinct pages or flows. Match existing sibling sub-features — do not invent Pattern C.

---

## 10. Import rules

| Rule | Detail |
|------|--------|
| `@shared/...` | Only for `shared/` layer (`tags`, `testmu-setup`, `generic.constants`) |
| No `@support` / `@fixtures` aliases | Use relative paths within `ui/` or `api/` |
| No `ui/` ↔ `api/` cross-import | Exception: UI auth may use `api/support/shared/auth/` |
| Long `../../../../shared/` chains | Replace with `@shared/domain/tags` etc. |
| Spec imports `test` | From `support/fixtures/<domain>/index.ts`, not sub-feature file |
| UI fixture base | `@shared/services/testmu-setup`, not `@playwright/test` |
| Registry imports scenario type | `import type { X } from '../../support/domain/.../models'` |

---

## 11. Quick decision tree

| Question | Answer → place in |
|----------|---------------------|
| Where does the test file go? | `<layer>/tests/<domain>/<sf>/<name>.spec.ts` |
| Where do locator strings go? | `selectors.ts` (UI only) |
| Where does `page.click` go? | `{Feature}Utils` method (UI) |
| Where does `request.get` go? | `{Feature}API` service class (API) |
| Where does a test-user row go? | `fixtures/<domain>/<sf>/data-registry.ts` |
| Where does the row's `interface` go (UI)? | `support/domain/<domain>/<sf>/models.ts` |
| Where does the row's `interface` go (API)? | `fixtures/<domain>/data-provider/*.ts` |
| Where does an API response shape go? | `support/domain/<domain>/<sf>/models/*.ts` |
| Where do enums / labels go? | `constants.ts` |
| Where does a pure transform go? | `*.helpers.ts` |
| Where do grouped `expect()` calls go? | `utils/*-assertions.ts` or utils class method |
| Where does Playwright `test.extend` go? | `support/fixtures/<domain>/<sf>.fixtures.ts` |
| Where is `test` exported for specs? | `support/fixtures/<domain>/index.ts` |
| Cross-domain helper? | `support/shared/` or `shared/` |
| New sub-feature — which layout? | Match Pattern A or B from domain siblings |

Full type decision tree: [type-placement.md](type-placement.md).  
Anti-patterns: [anti-patterns.md](anti-patterns.md).
