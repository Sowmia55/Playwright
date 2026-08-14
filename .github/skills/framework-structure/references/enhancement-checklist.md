# Enhancement Checklist

Print this after adding or extending tests. Substitute `<domain>`, `<sf>`, and `<layer>` (`ui` or `api`).

---

## Planning

- [ ] Inspected sibling files in `support/domain/<domain>/` — matched Pattern A or B
- [ ] Confirmed UI-only, API-only, or both (no unnecessary cross-layer files)
- [ ] Identified existing fixture `index.ts` to merge into (not creating duplicate `test` exports)

## Files created / updated in correct layers

- [ ] Spec: `<layer>/tests/<domain>/<sf>/<name>.spec.ts` (thin — no locators, no types, no constants)
- [ ] Data: `<layer>/fixtures/<domain>/<sf>/data-registry.ts` (concrete scenarios only)
- [ ] Types (UI scenario): `ui/support/domain/<domain>/<sf>/models.ts` (`interface`)
- [ ] Types (API dataset row): `api/fixtures/<domain>/data-provider/*.ts` (`interface`)
- [ ] Types (API response): `api/support/domain/<domain>/<sf>/models/*.ts` (`interface`)
- [ ] Constants: `*/support/domain/<domain>/<sf>/constants.ts` (enums, labels, endpoints, URLs)
- [ ] Cross-domain constants: `*/support/shared/constants/` or `shared/domain/`
- [ ] Selectors: `selectors.ts`, `{feature}-selectors.ts`, or Pattern B `selectors/<page>.ts` (UI only)
- [ ] Utils class: `{Feature}Utils` in `utils.ts` or `{feature}.ts` when domain has shared utils (UI)
- [ ] Utils fixture key: `{feature}Utils` camelCase injected in domain `*.fixtures.ts` (UI)
- [ ] Spec uses injected utils fixture — not direct imports of `validate*` functions (UI)
- [ ] Assertion utils: `utils/*-assertions.ts` or `*-utils.ts` (API) — exported `assert`/`validate` functions
- [ ] Helpers: `{topic}.helpers.ts` for pure functions only (no `Page`, no `expect`, no constants)
- [ ] CMS helpers (optional): `{topic}-cms-helpers.ts` for `mergeCmsContentFromIntercepts` / `resolveCmsText` — no hardcoded CMS copy in constants
- [ ] Services: `api/.../services/*-api.ts` (API only) — class
- [ ] Fixture wiring: `*/support/fixtures/<domain>/<sf>.fixtures.ts`
- [ ] Fixture index merged: `*/support/fixtures/<domain>/index.ts`
- [ ] Barrel updated: `support/domain/<domain>/<sf>/index.ts` if new exports added

## Spec quality

- [ ] Imports `test` from domain fixture index (UI) or API fixture index
- [ ] Uses `Tags.<DOMAIN>` from `@shared/domain/tags`
- [ ] Uses `login(page, ssoId)` for UI auth (not Auth SDK directly)
- [ ] Data-driven via registry `forEach` where multiple users/scenarios exist
- [ ] No `export type` / `export interface` in spec files
- [ ] No global `const` (URLs, endpoints, magic strings) in spec files
- [ ] Single one-off `expect()` only — grouped/reused expects moved to utils
- [ ] No `test.only` / no unexplained `test.skip`
- [ ] No secrets, hard-coded gateway URLs, or literal bearer tokens

## Type and constant quality

- [ ] Object shapes use `interface`, not `export type X = { ... }`
- [ ] API test row interfaces in `fixtures/.../data-provider.ts`, not `models/`
- [ ] API response interfaces in `support/domain/.../models/`, not spec or service
- [ ] Constants not embedded in helpers, utils, or spec files
- [ ] New env URLs defined in `*/configs/.env*` or via `process.env.*`

## Structural consistency

- [ ] No new single-sub-feature `fixtures/<domain>/<sf>/data-provider.ts`
- [ ] Scenario interfaces not duplicated across models and fixtures
- [ ] Cross-module functions exported standalone; domain interaction in classes
- [ ] `@shared/...` for shared imports; relative paths for support/fixtures
- [ ] No `ui/` <-> `api/` support cross-imports (except UI auth -> `api/support/shared/auth`)

## Validation

- [ ] `npm run type:check` passes
- [ ] `npm run lint:check` passes (no new errors in touched files)
- [ ] Affected spec run passes:

```bash
# Unix / macOS
env -u PLAYWRIGHT_BROWSERS_PATH npm run test:ui:sit -- <path-to-spec> --reporter=line
env -u PLAYWRIGHT_BROWSERS_PATH npm run test:api:sit -- <path-to-spec> --reporter=line

# Windows PowerShell
$env:PLAYWRIGHT_BROWSERS_PATH = $null; npm run test:ui:sit -- <path-to-spec> --reporter=line
$env:PLAYWRIGHT_BROWSERS_PATH = $null; npm run test:api:sit -- <path-to-spec> --reporter=line
```

## New sub-feature only (if applicable)

- [ ] `DeepLinks.<FEATURE>` registered in `ui/support/shared/constants/generic.constants.ts`
- [ ] `Tags.<SUBFEATURE>` added to `shared/domain/tags.ts` if new tag needed
- [ ] CI workflow or domain script updated only if team requires scheduled coverage
