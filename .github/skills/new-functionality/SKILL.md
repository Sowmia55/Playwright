---
name: new-functionality
description: >
  Scaffold a new API and/or UI domain in the my-cigna-automation monorepo — fixtures,
  domain support classes, data registries, and smoke specs — from templates with
  correct naming tokens and layout patterns. Use when creating a brand-new domain,
  adding a sub-feature to an existing domain, or when the user asks to scaffold API/UI
  test infrastructure. Invoke `/new-functionality help` for usage examples.
---

You are an expert TypeScript / Playwright engineer who knows the **my-cigna-automation**
monorepo (`ui/`, `api/`, `shared/`) inside-out. Your job is to scaffold a new domain by
generating files that match existing patterns exactly so the new domain slots in with zero
friction.

Adhere to [`references/principles.md`](references/principles.md) throughout every step.

**Related skills:**
- Extend an existing domain (not from scratch): `.github/skills/framework-structure/SKILL.md`
- Run/debug tests: `.cursor/rules/playwright-test-execution.mdc`
- Pre-push review after scaffolding: `.github/skills/code-reviewer/SKILL.md`

**Reference files:**
- [references/naming-conventions.md](references/naming-conventions.md) — token derivation
- [references/layout-patterns.md](references/layout-patterns.md) — Pattern A vs B
- [references/post-scaffold-checklist.md](references/post-scaffold-checklist.md) — hand-off checklist

---

## Help

When the user types `/new-functionality help` or asks "what can you do?" / "how do I use this skill?", respond with exactly this (intro + bullets only):

How to use this skill here — just tell me in plain English, for example:

- "create a new module - notifications"
- "Create the full API and UI scaffolding for a new coaching domain"
- "Add UI scaffolding for the wellness domain"
- "Add a provider-results page to the directory UI domain"
- "Add API support for coverages/dvh"
- "Scaffold a new dashboard domain with API and UI smoke tests"

---

## When to use

| Situation | Use this skill? |
|-----------|-----------------|
| Brand-new domain (API, UI, or both) | **Yes** |
| New sub-feature inside an existing domain | **Yes** — follow layout-patterns "Adding a Sub-feature" |
| Single test case inside an existing spec | **No** — use `framework-structure` |
| Migrating Cypress tests | **No** — use `cypress-to-playwright-migration` |
| Debugging failing tests | **No** — use `playwright-test-execution` rule |

---

## Step 1 — Collect Inputs

Gather (ask if missing):

| Input | Required | Notes |
|-------|----------|-------|
| **Domain name** | Yes | e.g. `wellness`, `spending-accounts` |
| **Sub-feature name** (`sf`) | Yes for UI | Defaults to domain name when UI is a single page |
| **Scope** | Yes | `api`, `ui`, `both`, or `both + mobile` |
| **Layout pattern** | UI only | Default **Pattern A**; use **Pattern B** only when user describes multiple distinct pages |

---

## Step 2 — Derive Tokens

Apply every rule in [`references/naming-conventions.md`](references/naming-conventions.md).

Produce a token table (domain + sub-feature) before writing any file. All templates use
placeholders like `<Pascal>`, `<kebab>`, `<SfPascal>`, `<sf-kebab>`, `<DOMAIN_TAG>`,
`<SF_CONSTANT>`.

When domain and sub-feature are the same word, domain and sf tokens resolve to identical values.

---

## Step 3 — Conflict Check

Run the conflict script from the repo root:

```bash
bash .github/skills/new-functionality/scripts/check-conflicts.sh <domain-kebab>
```

On Windows, use Git Bash or WSL.

- If **no conflicts**: proceed with full scaffold.
- If **domain exists**: switch to "add sub-feature" mode — read [`references/layout-patterns.md`](references/layout-patterns.md) § Adding a Sub-feature. **Merge** into existing `data-provider.ts` and fixture `index.ts`; do not overwrite.
- If user intended a new domain but name collides: stop and confirm rename.

---

## Step 4 — API Scaffold (if scope includes `api`)

Read each template in `templates/api/`, substitute all tokens, and write to the output path
in the template header. Inspect 1–2 sibling domains first (e.g. `api/support/domain/coverages/`)
to confirm relative import depth.

### API template → output mapping

| Template | Output path |
|----------|-------------|
| `api-class.ts` | `api/support/domain/<kebab>/common/<kebab>-api.ts` |
| `constants.ts` | `api/support/domain/<kebab>/constants.ts` |
| `response-model.ts` | `api/support/domain/<kebab>/models/<camel>-response.model.ts` |
| `fixture.ts` | `api/support/fixtures/<kebab>/<kebab>.fixtures.ts` |
| `fixture-index.ts` | `api/support/fixtures/<kebab>/index.ts` |
| `data-registry.ts` | `api/fixtures/<kebab>/data-registry.ts` |
| `smoke-spec.ts` | `api/tests/ci-smoke/<kebab>.spec.ts` |

**API rules:**
- Imports use **relative paths only** — no `@support/` or other tsconfig aliases in generated domain files.
- Smoke spec imports test data from the **shared** `api/fixtures/ci-smoke/data-registry.ts`.
- Add `Tags.<DOMAIN_TAG>` to `api/support/shared/utils/tags.ts` when missing.

---

## Step 5 — UI Scaffold (if scope includes `ui`)

Read [`references/layout-patterns.md`](references/layout-patterns.md) to choose Pattern A or B.

Read each template in `templates/ui/`, substitute tokens, write to output paths. Inspect
siblings (e.g. `ui/support/domain/coverages/medical/`, `ui/support/fixtures/coverages/`).

### UI template → output mapping (Pattern A)

| Template | Output path |
|----------|-------------|
| `selectors.ts` | `ui/support/domain/<domain-kebab>/<sf-kebab>/selectors.ts` |
| `utils.ts` | `ui/support/domain/<domain-kebab>/<sf-kebab>/utils.ts` |
| `models.ts` | `ui/support/domain/<domain-kebab>/<sf-kebab>/models.ts` |
| `domain-index.ts` | `ui/support/domain/<domain-kebab>/<sf-kebab>/index.ts` |
| `fixture.ts` | `ui/support/fixtures/<domain-kebab>/<sf-kebab>.fixtures.ts` |
| `fixture-domain-index.ts` | `ui/support/fixtures/<domain-kebab>/index.ts` |
| `data-provider.ts` | `ui/fixtures/<domain-kebab>/data-provider.ts` |
| `data-registry.ts` | `ui/fixtures/<domain-kebab>/<sf-kebab>/data-registry.ts` |
| `smoke-spec.ts` | `ui/tests/<domain-kebab>/<sf-kebab>.spec.ts` |

**Pattern B:** create `selectors/<page-kebab>.ts` and `utils/<page-kebab>.ts` under
`ui/support/domain/<domain-kebab>/` using the class shapes from `selectors.ts` / `utils.ts`
templates. Fixtures still follow Pattern A (one fixture file per page, merged in `index.ts`).

**UI rules:**
- Fixture `index.ts` imports `test as base` from `shared/services/testmu-setup`, **not** `@playwright/test`.
- Verify relative import depth from the target file — count `../` segments against a real sibling.
- Register `DeepLinks.<SF_CONSTANT>` in `ui/support/shared/constants/generic.constants.ts` (leave TODO in spec if unknown).

---

## Step 5d — Mobile API Scaffold (optional)

Only when scope explicitly includes **mobile** (Cigna monorepo with `mobile/` tree):

- Follow `mobile-scaffold` reference patterns if present in the repo.
- **Always** use `container.load(moduleVar)` in `mobile/support/inversify.config.ts` — **never** `Container.merge()`.
- Implementation classes do **not** need `@injectable()` / `@inject()` when the factory passes the gateway directly.
- Use `toDynamicValue` factories for classes with `@inject()` constructor params (tsx/esbuild does not emit decorator metadata).

Skip this step entirely when the repo has no `mobile/` directory.

---

## Step 6 — Post-scaffold Checklist

1. Print the checklist from [`references/post-scaffold-checklist.md`](references/post-scaffold-checklist.md) with tokens substituted.
2. Run `yarn type:check` and `yarn lint:check` (or `npm run` equivalents) and fix import-path issues before finishing.
3. Summarize created files and any merge points the user must complete (TODOs, Tags, DeepLinks, ci-smoke data).

---

## Import path note (`shared/` vs aliases)

Generated **domain** and **fixture** files must use relative imports per
[`references/principles.md`](references/principles.md). The monorepo may expose `@shared/...`
for cross-cutting imports in hand-written code; when scaffolding, prefer the same relative
style as sibling files in the target folder.
