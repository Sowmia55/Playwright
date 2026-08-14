# Anti-patterns — Framework Structure

Reject these during implementation or code review.

Full placement tables: [placement-tables.md](placement-tables.md)

---

## File placement

| Anti-pattern | Correct approach |
|--------------|------------------|
| `ui/fixtures/<domain>/<sf>/data-provider.ts` for one sub-feature or domain `shared/data-provider.ts` | Types in `support/domain/.../models.ts` (UI) |
| API test row interface in `support/domain/.../models/` | `api/fixtures/<domain>/data-provider/*.ts` |
| API response interface in spec or service file | `api/support/domain/<domain>/models/*.ts` |
| Scenario interface only in `data-registry.ts` | Define in `models.ts` (UI) or `data-provider.ts` (API) |
| Locators in spec file | `selectors.ts` |
| `page.click` / `expect(locator)` in spec | `{Feature}Utils` methods via fixture |
| `export async function validate*(page, ...)` in UI domain | `{Feature}Utils` class + fixture injection |
| API `request.get` in spec | `*API` service class |
| New file at domain root when siblings use `<sf>/` subfolders | Match sibling layout |

---

## Types and constants

| Anti-pattern | Correct approach |
|--------------|------------------|
| `export type Foo = { ... }` for object shapes | `export interface Foo { ... }` in models or data-provider |
| `"FULL" \| "LITE"` string unions when enum exists | `EapType.FULL` from `constants.ts` |
| Constants defined in spec files | `constants.ts` or `constants/` subfolder |
| Constants defined inside `*.helpers.ts` | `constants.ts` |
| Env URLs hardcoded only in spec | `constants.ts` + `*/configs/.env*` or `process.env.*` |
| Duplicate enum in UI and fixtures layers | One enum in `support/domain/.../constants.ts` |
| Cross-domain enum in sub-feature `constants.ts` | `shared/domain/generic.constants.ts` |
| Hardcoded CMS display strings when page intercepts `ContentJSON` | CMS key enum in `constants.ts` + `resolveCmsText` in `*-cms-helpers.ts` |
| API fixture importing from `ui/support/domain/...` | Inline strings or API-local constants |

---

## Specs and expects

| Anti-pattern | Correct approach |
|--------------|------------------|
| Multiple grouped `expect()` blocks in spec | `assert*()` / `validate*()` in `utils/*-assertions.ts` |
| Reused `expect()` logic in multiple specs | Exported function in `utils/` |
| `export type` / `export interface` in spec | `models.ts` (UI) or `data-provider.ts` / `models/` (API) |
| Global `const BASE_URL` / endpoint paths in spec | `constants.ts` |
| `import { test } from "@playwright/test"` in UI domain spec | `import { test } from ".../support/fixtures/<domain>"` |
| Raw tag strings `{ tag: "@coverages" }` | `Tags.COVERAGES` from `@shared/domain/tags` |
| Hard-coded bearer tokens | `process.env.*`, fixture `ssoId`, auth fixtures |
| `test.only` / `test.skip` left in committed code | Remove unless user explicitly requested |
| `npx playwright test` | `npm run test:ui:sit` / `npm run test:api:sit` with `env -u PLAYWRIGHT_BROWSERS_PATH` |

---

## Functions and classes

| Anti-pattern | Correct approach |
|--------------|------------------|
| HTTP calls in utils files | `services/*-api.ts` class |
| Domain page interactions as loose exported functions (UI) | `{Feature}Utils` class in `{Feature}.ts` or `utils.ts` |
| `export type { Scenario }` re-export in `data-registry.ts` with no consumers | `import type` locally only; consumers import from `models.ts` |
| `expect()` in `*.helpers.ts` | Utils class private method (UI) or `utils/*-utils.ts` (API) |
| Cross-module utility buried inside a domain class | Export standalone from `shared/utils/` or `support/shared/utils/` |
| `await expect(value).toBeTruthy()` on sync matcher | `expect(value).toBeTruthy()` — no `await` |

---

## Fixtures index

| Anti-pattern | Correct approach |
|--------------|------------------|
| New `*.fixtures.ts` not merged into domain `index.ts` | Spread into domain `*AllFixtures` equivalent |
| UI fixture base from `@playwright/test` | `@shared/services/testmu-setup` |
| Separate `test` export per sub-feature file consumed by specs | Single merged `test` from domain `index.ts` |

---

## Imports

| Anti-pattern | Correct approach |
|--------------|------------------|
| `../../../../../../shared/...` long relative chains to shared | `@shared/domain/tags` |
| `@support/...` or `@fixtures/...` aliases | Relative paths (aliases do not exist) |
| UI spec importing `api/support/domain/...` | Use `shared/` for truly cross-cutting types, or duplicate in UI layer |

---

## Scope creep

| Anti-pattern | Correct approach |
|--------------|------------------|
| Refactoring unrelated sub-features in the same PR | Touch only the sub-feature under change |
| Moving files without updating all imports | Run `npm run type:check` after every move |
| Inventing Pattern C layout | Pattern A or B only — match domain siblings |
