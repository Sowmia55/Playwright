---
name: framework-structure
description: >
  Enforces my-cigna-automation Playwright framework layout, file placement, naming,
  and layering when adding tests, enhancements, fixtures, page objects, or API clients
  to an existing domain. Use when adding or extending UI/API specs, moving types or
  helpers, scaffolding a sub-feature inside an existing domain, or when the user asks
  where code should live or whether changes follow project structure. Invoke
  `/framework-structure help` for usage examples.
---

You are an expert TypeScript / Playwright engineer working in the **my-cigna-automation** monorepo
(`ui/`, `api/`, `shared/`). Your job is to place every new artifact in the correct layer,
match sibling layout patterns, wire fixtures correctly, and keep specs thin.

**Related skills:**
- New domain from scratch: `.github/skills/new-functionality/SKILL.md`
- Cypress migration: `.github/skills/cypress-to-playwright-migration/SKILL.md`
- Run/debug tests: `.cursor/rules/playwright-test-execution.mdc`
- Fix structural review findings: `.github/skills/fix-review-comments/SKILL.md`

**Reference files:**
- [references/layer-map.md](references/layer-map.md) — repo topology and data-flow
- [references/placement-tables.md](references/placement-tables.md) — sections 1–11
- [references/type-placement.md](references/type-placement.md) — type/constants/helpers decision tree
- [references/anti-patterns.md](references/anti-patterns.md) — rejection tables
- [references/enhancement-checklist.md](references/enhancement-checklist.md) — post-change checklist

---

## Help

When the user types `/framework-structure help` or asks "what can you do?" / "how do I use this skill?", respond
with exactly this (intro + bullets only):

How to use this skill here — just tell me in plain English, for example:

- "Fix structural drift in `ui/support/domain/directory`"
- "Where should this helper live?"
- "Add a UI test for copay-at-a-glance in coverages"
- "Scaffold a new sub-feature inside `api/tests/rx`"
- "Does this spec follow project structure?"
- "Where do I put API types for M2M parity?"
- "Move these expects out of the spec file"

---

## When to use

| Situation | Use this skill? |
|-----------|-----------------|
| Adding a test or enhancement inside an **existing** domain | **Yes** |
| Moving types, helpers, or utils to the correct layer | **Yes** |
| Scaffolding a sub-feature (new folder under existing domain) | **Yes** |
| User asks "where should X live?" or "does this follow structure?" | **Yes** |
| Creating a **brand-new domain** from scratch | **No** — use `new-functionality` skill |
| Migrating Cypress tests to Playwright | **No** — use `cypress-to-playwright-migration` skill (then return here for placement) |
| Running or debugging failing tests | **No** — use `playwright-test-execution` rule |

---

## The four layers

Every UI or API change touches up to four layers. Specs orchestrate; everything else lives below.

| # | Layer | Path | Responsibility |
|---|-------|------|----------------|
| 1 | **Tests** | `<layer>/tests/<domain>/` | Thin `*.spec.ts` — login, navigate, call fixture methods, data-driven loops |
| 2 | **Static fixtures** | `<layer>/fixtures/<domain>/` | Concrete scenario rows (`data-registry.ts`), no business logic |
| 3 | **Fixture wiring** | `<layer>/support/fixtures/<domain>/` | `test.extend`, merge sub-feature fixtures in `index.ts` |
| 4 | **Domain support** | `<layer>/support/domain/<domain>/` | Selectors, utils classes, services, models, constants, helpers |

Plus **shared** layers:
- `<layer>/support/shared/` and `ui/support/helpers/` — layer-local cross-domain
- `shared/` — tags, testmu-setup, reporters (import via `@shared/...`)

Full topology: [references/layer-map.md](references/layer-map.md).

---

## What to place where

| Content type | UI location | API location |
|--------------|-------------|--------------|
| Spec file | `ui/tests/<domain>/<sf>/*.spec.ts` | `api/tests/<domain>/<sf>/*.spec.ts` |
| Scenario `interface` | `ui/support/domain/<domain>/<sf>/models.ts` | `api/fixtures/<domain>/data-provider/*.ts` |
| Response `interface` | N/A | `api/support/domain/<domain>/<sf>/models/*.ts` |
| Scenario rows | `ui/fixtures/<domain>/<sf>/data-registry.ts` | `api/fixtures/<domain>/<sf>/data-registry.ts` |
| Selectors | `selectors.ts` or `selectors/<page>.ts` | N/A |
| Page interaction | `{Feature}Utils` class | N/A |
| HTTP client | N/A | `services/*-api.ts` |
| Assertions (grouped) | Utils class method or `*-assertions.ts` | `utils/*-utils.ts` |
| Pure transforms | `*.helpers.ts` | `*.helpers.ts` |
| Constants / enums | `constants.ts` | `constants.ts` |
| Fixture wiring | `ui/support/fixtures/<domain>/*.fixtures.ts` | `api/support/fixtures/<domain>/*.fixtures.ts` |

Full tables: [references/placement-tables.md](references/placement-tables.md).

---

## Function / class export rules

| Pattern | Use for | Example |
|---------|---------|---------|
| `class {Feature}Utils` | UI clicks, fills, navigation | `EapUtils`, `CopayAtAGlanceUtils` |
| `class {Feature}API` | API HTTP verbs | `PaymentMethodsAPI`, `M2MParityApiService` |
| `export function assert*(...)` | Reusable response/page assertions | `assertParityResponse()` |
| `export function` (pure) | Stateless transforms | `formatCopayLabel()` in `*.helpers.ts` |
| `export interface` | Object shapes | `EapHealthTopicsScenario` |
| `export enum` / `as const` | Labels, endpoints | `EapType`, `ENDPOINTS` |

**Cross-module rule:** utilities used by multiple domains export standalone from `support/shared/utils/` or `shared/` — not as private methods buried in one domain class.

---

## Domain utils vs shared helpers (UI)

### Wrong — loose function in domain folder

```ts
// ui/support/domain/coverages/eap/utils.ts  ❌
export async function validateEapTopics(page: Page, scenario: EapScenario): Promise<void> {
  await expect(page.getByRole('heading', { name: scenario.title })).toBeVisible();
}
```

### Right — class + fixture injection

```ts
// ui/support/domain/coverages/eap/utils.ts  ✅
export class EapUtils {
  constructor(private readonly page: Page) {}

  async validateHealthTopics(scenario: EapHealthTopicsScenario): Promise<void> {
    await expect(this.page.getByRole('heading', { name: scenario.title })).toBeVisible();
  }
}

// ui/support/fixtures/coverages/eap.fixtures.ts
eapUtils: async ({ page }, use) => {
  await use(new EapUtils(page));
},

// ui/tests/coverages/eap/eap-health-topics.spec.ts
test('EAP health topics', { tag: Tags.EAP }, async ({ eapUtils, page }) => {
  await eapUtils.validateHealthTopics(scenario);
});
```

### Decision rule

| Question | Place in |
|----------|----------|
| Does it use `page.*` or `expect(locator)`? | `{Feature}Utils` class + fixture |
| Is it navigation used by many domains? | `ui/support/helpers/navigation.ts` |
| Is it auth? | `ui/support/domain/auth/` |
| Is it pure (no Page, no expect)? | `*.helpers.ts` |

See also: `.cursor/rules/ui-page-util-fixtures.mdc`.

---

## `interface` vs `type` (quick reference)

| Use | Construct |
|-----|-----------|
| Scenario rows, API responses, payloads | `export interface Foo { ... }` |
| Function type alias | `export type Handler = (x: string) => void` |
| Small primitive union | `export type Status = 'active' \| 'inactive'` |
| Utility / mapped types | `export type PartialFoo = Partial<Foo>` |

**Rule:** Never `export type Foo = { field: string }` — use `interface Foo`. Full detail: [references/type-placement.md](references/type-placement.md).

---

## Spec allowed / forbidden

### Allowed

- Import `test` from domain fixture `index.ts`
- `Tags.<DOMAIN>` from `@shared/domain/tags`
- `login(page, ssoId)`, `navigate(page, DeepLinks.X)`
- `registry.forEach(...)` data-driven tests
- Single one-off `expect()` not reused elsewhere
- Fixture destructuring: `async ({ eapUtils }) =>`

### Forbidden

- Locators, `page.click`, `expect(locator)` in spec
- `export interface` / `export type` in spec
- Global `const` URLs, endpoints, tokens
- `import { test } from '@playwright/test'` (UI)
- Raw `tag: '@coverages'` strings
- `request.get` / `request.post` in spec (API)
- `new FeatureUtils(page)` — use fixtures
- Grouped/reused `expect()` blocks — extract to utils

---

## When to extract `expect()`

| Keep inline | Extract to utils |
|-------------|------------------|
| One assertion, one test | 2+ related expects for one outcome |
| Unique assertion | Same logic in 2+ specs |
| Simple boolean check | API response field validation |
| | CMS-resolved text validation |

Target: `utils/*-assertions.ts`, utils class method, or `assert*()` export (API).

---

## Workflow

### Step 1 — Inspect siblings

Before creating any file:

1. List existing files in `support/domain/<domain>/` and `support/domain/<domain>/<sf>/`.
2. Note Pattern A (flat) vs Pattern B (nested `selectors/`, page subfolders).
3. Read one canonical spec + fixture `index.ts` in the same domain.
4. Confirm UI-only, API-only, or both layers needed.

### Step 2 — Choose Pattern A or B

| Pattern | When | Example |
|---------|------|---------|
| **A** — flat sub-feature | Single page / small flow | `coverages/copay-at-a-glance/` |
| **B** — nested pages | Multiple pages / large flow | `directory/clearity/medical/` |

Match siblings. Never invent a third layout.

### Step 3 — Place artifacts

Create only what the change requires. **Forbidden placements:**

- Types in spec files
- Locators in spec or utils (use `selectors.ts`)
- Constants in helpers or spec
- API row interfaces in `support/domain/.../models/` (use `data-provider/`)
- `request.*` in utils (use `services/`)
- `page.*` in `*.helpers.ts`
- `expect()` in `*.helpers.ts`
- New `*.fixtures.ts` not merged into domain `index.ts`
- `fixtures/<domain>/<sf>/data-provider.ts` for single sub-feature (API)

Use [references/type-placement.md](references/type-placement.md) for each artifact.

### Step 4 — Wire fixtures

1. Create or extend `support/fixtures/<domain>/<sf>.fixtures.ts`.
2. UI base: extend from `@shared/services/testmu-setup` (not `@playwright/test`).
3. Register utils with camelCase key: `eapUtils`, `copayAtAGlanceUtils`.
4. Spread into domain `support/fixtures/<domain>/index.ts` — specs import `test` from here only.
5. Inject dependent utils in fixture factory when one util uses another.

### Step 5 — Write thin spec

```ts
// ui/tests/coverages/eap/eap-health-topics.spec.ts
import { test } from '../../../support/fixtures/coverages';
import { Tags } from '@shared/domain/tags';
import { login } from '../../../support/domain/auth/auth0-login';
import { navigate } from '../../../support/helpers/navigation';
import { DeepLinks } from '../../../support/shared/constants/generic.constants';
import { eapHealthTopicsScenarios } from '../../../fixtures/coverages/eap/data-registry';

eapHealthTopicsScenarios.forEach((scenario) => {
  test(
    `EAP health topics — ${scenario.eapType}`,
    { tag: Tags.EAP },
    async ({ page, eapUtils }) => {
      await login(page, scenario.ssoId);
      await navigate(page, DeepLinks.EAP_HEALTH_TOPICS);
      await eapUtils.validateHealthTopics(scenario);
    },
  );
});
```

Specs contain **no** selectors, types, constants, or grouped expects.

### Step 6 — Validate

```bash
npm run type:check
npm run lint:check

# Unix / macOS
env -u PLAYWRIGHT_BROWSERS_PATH npm run test:ui:sit -- ui/tests/<domain>/<sf>/<spec>.spec.ts --reporter=line
env -u PLAYWRIGHT_BROWSERS_PATH npm run test:api:sit -- api/tests/<domain>/<sf>/<spec>.spec.ts --reporter=line

# Windows PowerShell
$env:PLAYWRIGHT_BROWSERS_PATH = $null; npm run test:ui:sit -- tests/<path>.spec.ts --reporter=line
$env:PLAYWRIGHT_BROWSERS_PATH = $null; npm run test:api:sit -- tests/api-test/<path>.spec.ts --reporter=line
```

Print [references/enhancement-checklist.md](references/enhancement-checklist.md) after implementation.

**Never** use `npx playwright test` directly — it skips `TEST_ENV`, `TEST_SUITE`, and repo config.

---

## Naming conventions

| Artifact | Convention | Example |
|----------|------------|---------|
| File names | `kebab-case.ts` | `data-registry.ts`, `m2m-parity-utils.ts` |
| Utils class | `{Feature}Utils` PascalCase | `CopayAtAGlanceUtils` |
| API service class | `{Feature}API` or `{Feature}ApiService` | `PaymentMethodsAPI` |
| Fixture key | `{feature}Utils` camelCase | `eapUtils`, `copayAtAGlanceUtils` |
| Fixture file | `{sf}.fixtures.ts` | `eap.fixtures.ts` |
| Helpers file | `{topic}.helpers.ts` | `copay-at-a-glance.helpers.ts` |
| Assertions file | `{topic}-assertions.ts` | `m2m-parity-assertions.ts` |
| Selectors file | `selectors.ts` or `{page}-selectors.ts` | `landing-selectors.ts` |
| Registry export | `{feature}Scenarios` camelCase | `eapHealthTopicsScenarios` |
| Data-provider file | `{domain}-data-provider.ts` | `coverage-data-provider.ts` |

---

## Import rules

| Rule | Detail |
|------|--------|
| `@shared/...` | Only for `shared/` (`@shared/domain/tags`, `@shared/services/testmu-setup`) |
| No `@support` / `@fixtures` aliases | Use relative paths |
| No `ui/` ↔ `api/` cross-import | Exception: UI auth → `api/support/shared/auth/` |
| Spec `test` import | From `support/fixtures/<domain>/index.ts` |
| UI fixture base | `@shared/services/testmu-setup` |
| Prefer `@shared/` over long `../../../../shared/` chains | |

---

## Canonical examples

### Copay-at-a-glance (Pattern A — UI)

```
ui/tests/coverages/copay-at-a-glance/copay-at-a-glance.spec.ts
ui/fixtures/coverages/copay-at-a-glance/data-registry.ts
ui/support/domain/coverages/copay-at-a-glance/
├── constants.ts
├── models.ts
├── selectors.ts
├── utils.ts                    # CopayAtAGlanceUtils
├── copay-at-a-glance.helpers.ts
└── index.ts
ui/support/fixtures/coverages/copay-at-a-glance.fixtures.ts
ui/support/fixtures/coverages/index.ts   # merges copayAtAGlanceUtils
```

Split trigger: if selectors exceed ~150 lines or multiple distinct pages emerge, migrate to Pattern B.

### Clearity medical (Pattern B — UI)

```
ui/tests/directory/clearity/clearity-medical.spec.ts
ui/fixtures/directory/clearity/medical/data-registry.ts
ui/support/domain/directory/clearity/medical/
├── constants.ts
├── models.ts
├── selectors/
│   ├── landing.ts
│   └── results.ts
├── clearity-medical-utils.ts
└── clearity-medical.helpers.ts
ui/support/fixtures/directory/clearity-medical.fixtures.ts
ui/support/fixtures/directory/index.ts
```

Behavioral assessment is a sibling sub-feature under `clearity/behavioral/` — copy its layout, do not merge unrelated flows.

### API M2M parity (coverages)

```
api/tests/coverages/authorization/m2m-parity.spec.ts
api/fixtures/coverages/data-provider/coverage-data-provider.ts
api/fixtures/coverages/authorization/m2m-parity-data-registry.ts
api/support/domain/coverages/coverage-profile/
├── models/m2m-parity-models.ts
├── services/m2m-parity-api.ts
└── utils/m2m-parity-utils.ts
api/support/fixtures/coverages/authorization.fixtures.ts
api/support/fixtures/coverages/index.ts
```

---

## Anti-patterns summary (critical rejections)

Reject these immediately — full tables in [references/anti-patterns.md](references/anti-patterns.md):

1. Types or constants defined in spec files
2. Locators or `page.*` calls in specs
3. Loose `export async function validate*(page, ...)` in UI domain (use utils class)
4. `request.*` in spec or utils (use service class)
5. API row interfaces in `support/domain/.../models/` (use `data-provider/`)
6. `export type Foo = { ... }` for object shapes (use `interface`)
7. Constants in `*.helpers.ts` or inline in utils
8. `expect()` in `*.helpers.ts`
9. New fixture file not merged into domain `index.ts`
10. UI `test` from `@playwright/test` instead of domain fixture
11. `npx playwright test` instead of `npm run test:ui:sit` / `npm run test:api:sit`

---

## Quick decision tree

| Question | → Place in |
|----------|------------|
| Test file? | `<layer>/tests/<domain>/<sf>/*.spec.ts` |
| Locator string? | `selectors.ts` (UI) |
| `page.click` / `page.fill`? | `{Feature}Utils` + fixture (UI) |
| `request.get` / `request.post`? | `{Feature}API` service (API) |
| Test-user row data? | `fixtures/.../data-registry.ts` |
| Row `interface` (UI)? | `support/domain/.../models.ts` |
| Row `interface` (API)? | `fixtures/.../data-provider/*.ts` |
| API response shape? | `support/domain/.../models/*.ts` |
| Enum / label / endpoint? | `constants.ts` |
| Pure transform? | `*.helpers.ts` |
| Grouped `expect()`? | `utils/*-assertions.ts` or utils method |
| `test.extend` wiring? | `support/fixtures/<domain>/*.fixtures.ts` |
| Exported `test` for specs? | `support/fixtures/<domain>/index.ts` |
| Cross-domain helper? | `support/shared/` or `shared/` |

---

## This repo appendix

This Playwright learning repo uses a **simplified** layout. Full Cigna four-layer rules apply when working in `ui/`, `api/`, or `shared/` monorepo paths.

| Local path | Cigna equivalent | Notes |
|------------|------------------|-------|
| `tests/` | `ui/tests/` | Thin UI specs |
| `tests/api-test/` | `api/tests/` | Thin API specs |
| `pages/` | `ui/support/domain/<domain>/` utils + selectors | Page Object Model — instantiate with `new LoginPage(page)` |
| `specs/` | Planner markdown plans | Not executable code |
| `playwright.config.js` | `ui/configs/` / `api/configs/` | Single config, `testDir: './tests'` |

### Local conventions

- **pages/** — UI interaction only; assertions stay in specs (or extract to page methods when reused).
- **tests/** — Behavior and assertions; no raw locator strings when a page object exists.
- **tests/api-test/** — API specs; use `request` fixture or shared API helpers.
- Introduce `fixtures/` with `test.extend()` when shared setup is needed (auth, test data).
- Validation commands for this repo:

```bash
# Windows PowerShell
$env:PLAYWRIGHT_BROWSERS_PATH = $null; npm run test:ui:sit -- tests/<path>.spec.ts --reporter=line
$env:PLAYWRIGHT_BROWSERS_PATH = $null; npm run test:api:sit -- tests/api-test/<path>.spec.ts --reporter=line
```

When the user is working in this repo (not Cigna monorepo paths), apply local paths above but keep the **thin spec** principle: no types, no constants, no grouped business logic in spec files.
