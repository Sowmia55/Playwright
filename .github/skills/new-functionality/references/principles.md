# Principles

These rules govern the entire new-functionality workflow from Step 1 through Step 6.

## Core Rules

| Principle | Detail |
| :--- | :--- |
| **No path aliases** | This repo's `tsconfig.json` defines NO `paths` aliases (`@support/`, `@fixtures/` etc. do not exist). All imports must use relative paths. Verify against the actual file location before writing. |
| **Domain folder is singular** | The correct path is `api/support/domain/` (singular), NOT `api/support/domains/`. Same for `ui/support/domain/`. |
| **UI fixture base** | UI fixtures MUST import `test as base` from `shared/services/testmu-setup`, NOT from `@playwright/test`. Verify relative depth from the target file (see `ui/support/fixtures/coverages/` for examples). |
| **API response validation** | API class methods use `response.ok()` + `throw`, not `expect(response.status()).toBe(200)`. |
| **Tags constant** | Smoke specs must import `Tags` from the repo's tags module and use `Tags.<DOMAIN_TAG>`, not raw string literals. |
| **CI smoke registry** | The smoke spec imports test users from the SHARED `api/fixtures/ci-smoke/data-registry.ts`, not a domain-specific ci-smoke file. |
| **No hard-coded base URLs or secrets** | Always use `process.env.DIGITAL_GATEWAY_URL` (already established in constructor). Never write literal tokens, passwords, or URLs. |
| **Minimal stubs, not working code** | Generate compilable stubs with clear `TODO` comments. Do not invent endpoint paths or selectors. |
| **One class per file** | Keep API classes, selectors, utils, models, and fixtures in separate files. |
| **kebab-case file names** | File and folder names are always `kebab-case`. Class and type names are always `PascalCase`. |
| **No `test.only` / `test.skip`** | Never add these to generated spec files. |

## Follow Existing Patterns

Before writing any file, inspect 1–2 sibling files in the same folder to confirm:

- Import paths (relative depth, file extension conventions)
- Class/fixture structure
- Whether the domain index already exists (merge vs create)

This prevents import-path drift that breaks `type:check`.
