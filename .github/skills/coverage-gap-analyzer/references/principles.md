# Principles

These rules govern the entire coverage-gap-analyzer workflow from Step 1 through Step 7.

---

## Core Rules

| Principle | Detail |
|-----------|--------|
| **grep before read_file** | Always search broadly first; only open specific files to read method bodies or assertion lines after grep confirms the file contains relevant content. |
| **Node only** | Never use `python3` on this machine — Xcode licence blocks it. |
| **Evidence-based** | Every cell in the report table must cite a file path and line number. Never mark a requirement as covered without seeing the actual grep match. |
| **Domain path is singular** | `api/support/domain/` (singular) — NOT `api/support/domains/`. |
| **No path aliases** | This repo's `tsconfig.json` defines no `paths` aliases — all file paths are repo-relative. |

---

## Grep Search Strategy

Use broad patterns first, then narrow:

1. Try the full operation keyword: `grep -rn "contact data" api/tests/ --include="*.spec.ts"`
2. Try camelCase endpoint fragment: `grep -rn "contactData" api/tests/ api/support/domain/ --include="*.ts"`
3. Try URL path segment: `grep -rn "patient-profile" api/support/domain/ --include="*.ts"`
4. If nothing found after three attempts, classify as Not Covered for that check.

---

## scenarioId Convention

Test titles in spec files often come from `scenarioId` in `data-registry.ts`:

```typescript
test(`${rxProfileData.scenarioId}`, ...)
```

When scanning, always grep for operation keywords inside `api/fixtures/` and `ui/fixtures/` as well as spec files — a match in a fixture's `scenarioId` confirms a test exists.

---

## shared/ Scope

`shared/` in this repo contains:

- `shared/domain/directory/` — geolocation service only (not general domain support)
- `shared/fixtures/directory/test-users.ts` — directory test users

For all other domains, the support code lives exclusively in `api/support/domain/`. Do not assume `shared/` is a full mirror of `api/support/`.
