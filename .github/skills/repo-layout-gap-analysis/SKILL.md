---
name: repo-layout-gap-analysis
description: >
  Maps what exists vs what is missing in this training Playwright repo compared to the
  Cigna my-cigna-automation monorepo. Use when scaffolding domains, adding API/UI fixtures,
  debugging missing imports, or when skills, CI workflows, or domain-map docs reference paths
  that do not exist here. Invoke with "what exists in this repo", "repo layout gaps", or
  "is claims API implemented".
---

You are working in a **training/simplified Playwright repository** — not the full Cigna monorepo. Skills under `.github/skills/` and CI workflows describe the **target** layout; this repo implements only a subset.

**Before creating files or imports**, read this skill and [references/layer-inventory.md](references/layer-inventory.md). Do not assume monorepo paths exist.

---

## Help

When the user types `/repo-layout-gap-analysis help` or asks "what can you do?", respond with exactly this (intro + bullets only):

How to use this skill — tell me in plain English, for example:

- "What exists in this repo vs the Cigna monorepo?"
- "Is the claims API fixture stack implemented?"
- "Where should I put a new API test?"
- "Why is my import failing — does this file exist here?"
- "What's missing to add UI fixtures?"
- "Does `@shared` work in this repo?"

---

## Quick facts

| Area | In this repo | Full monorepo (skills/CI assume) |
|------|--------------|----------------------------------|
| UI layer | **No** `ui/` tree | `ui/tests/`, `ui/support/domain/`, `ui/support/fixtures/` |
| API layer | **Partial** `api/` (claims medical only) | Full `api/tests/`, `api/support/domain/<domain>/`, `api/fixtures/` |
| Demo tests | `tests/` + `tests/api-test/` | Not used in monorepo |
| Shared layer | `shared/` (partial) | Full `shared/domain/`, reporters, fixtures |
| Auth | API: `api/support/shared/auth/my-cigna-auth0.ts` | Same + UI `auth0-login.ts` |
| UI login | Stub in `shared/services/login.ts` | `ui/support/domain/auth/auth0-login.ts` |
| `@shared` alias | **Yes** — `tsconfig.json` `paths` | Same |
| Test runner | `npm run test:api:sit` → `api/configs/playwright.api.config.ts` | Same pattern |

---

## Decision tree

### Adding or extending API tests

1. **Domain fixture stack exists?** Check `api/support/fixtures/<domain>/` and `api/support/domain/<domain>/`.
   - **Claims (medical)**: exists — extend under `api/tests/claims/`, `api/fixtures/claims/`.
   - **Other domains**: scaffold from `.github/skills/new-functionality/templates/api/`.

2. **Import paths**:
   - Tags/constants: `@shared/domain/tags`, `@shared/domain/generic.constants`
   - Domain API/utils: relative from spec, e.g. `../../../support/fixtures/claims`
   - Auth: `api/support/shared/auth/my-cigna-auth0.ts` (`getAuth0AccessToken`)

3. **Env**: `api/configs/.env`, `.env.sit`, `.env.local` — never commit secrets.

4. **Do not** put domain API specs in `tests/api-test/` — that folder is for basic `@playwright/test` + `request` tutorials only.

### Adding UI tests

- **No `ui/` layer exists.** Use `tests/` with page objects (`pages/`) for demos, or scaffold `ui/` from `.github/skills/new-functionality/templates/ui/`.
- `shared/services/login.ts` throws until UI auth is implemented.

### Using other skills

| Skill | Caveat in this repo |
|-------|---------------------|
| `framework-structure` | Describes full monorepo — verify paths exist first |
| `coverage-gap-analyzer` | `domain-map.md` lists specs not present here |
| `new-functionality` | Templates are the source of truth for new domains |
| `cigna-nx-playwright-parity` | Requires `ui/` — not applicable yet |

---

## What exists today (summary)

### `shared/`

| Path | Status |
|------|--------|
| `shared/domain/tags.ts` | `Tags.CLAIMS`, `Tags.MEDICAL`, etc. |
| `shared/domain/generic.constants.ts` | Date formats, rel codes |
| `shared/domain/qe-api-environment.ts` | QE API base URLs |
| `shared/fixtures/directory/test-users.ts` | Directory SSO IDs only |
| `shared/services/testmu-setup.ts` | LambdaTest `test.extend` wrapper |
| `shared/services/login.ts` | **Stub** — throws "not implemented" |
| `shared/services/databricks.ts` | Exists |
| `shared/reporters/*` | Teams, JSON, AI reporters |

**Not present**: `shared/domain/directory/consumer-codes.ts`, geolocation helpers, claims test users in `shared/fixtures/`.

### `api/` (partial claims)

| Path | Status |
|------|--------|
| `api/support/fixtures/claims/` | `test.extend` with `getClaimsApi`, utils fixtures |
| `api/support/domain/claims/` | API clients, models, utils |
| `api/support/shared/auth/my-cigna-auth0.ts` | Auth0 token retrieval |
| `api/fixtures/claims/medical/summary-data-registry.ts` | Medical summary scenarios |
| `api/tests/claims/medical/medical-summary.spec.ts` | One claims spec |
| `api/configs/playwright.api.config.ts` | API Playwright config |

**Not present** (per `domain-map.md`): `api/tests/ci-smoke/`, `api/tests/claims/user-profile/`, other domains (coverages, directory API, iam, rx, etc.).

### `tests/` (training demos)

Direct `@playwright/test` — no domain fixtures. Includes `tests/demo/login.spec.js`, `tests/api-test/*.spec.js`.

---

## Common pitfalls

1. **Assuming `ui/` exists** — skills and `shared/services/login.ts` reference it; it does not.
2. **Using `domain-map.md` paths blindly** — most spec paths are aspirational here.
3. **Mixing test layers** — domain specs belong in `api/tests/`, not `tests/api-test/`.
4. **Tags import** — use `@shared/domain/tags`, not `api/support/shared/utils/tags` (monorepo path; not used here).
5. **CI workflows** — `.github/workflows/schedule-claims.yml` may reference paths that do not exist yet.

---

## Scaffolding checklist (new API domain)

When adding a domain not yet in `api/`:

```
- [ ] api/support/domain/<domain>/ — API class, models, constants
- [ ] api/support/fixtures/<domain>/ — test.extend fixtures + index.ts
- [ ] api/fixtures/<domain>/ — data-registry + data-provider
- [ ] api/tests/<domain>/ — spec(s)
- [ ] Env vars in api/configs/.env.<env>
- [ ] Auth wired via getAuth0AccessToken if user-scoped
- [ ] Tags in @shared/domain/tags if new tag needed
```

Copy from `.github/skills/new-functionality/templates/api/` — do not invent alternate folder names.

---

## Additional resources

- Full file inventory: [references/layer-inventory.md](references/layer-inventory.md)
- Monorepo target layout: `.github/skills/framework-structure/references/layer-map.md`
- Domain path reference (monorepo): `.github/skills/coverage-gap-analyzer/references/domain-map.md`
- Scaffold templates: `.github/skills/new-functionality/templates/`
