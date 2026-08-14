# Fix Strategies

Reference for Step 3 of the workflow. For each finding type, apply the strategy described below.
Always read the file and understand the root cause (Step 2) before writing any code.

---

## Unused Imports / Variables

Remove the import line or declaration entirely. Before deleting an exported symbol, verify with
a repo search that no other file imports it from this module.

---

## `any` Types

Replace with the narrowest correct type. Prefer in this order:
1. An existing interface from `*/models/` or `*/domain/` directories.
2. A generic (`T`, `Response<T>`) when the concrete type is not yet modelled.
3. `unknown` with a type guard over a naked `any`.

---

## Non-null Assertions (`!`)

Replace with a proper null check, optional chaining (`?.`), or an explicit
`expect(value).toBeDefined()` assertion before first use.

---

## Hard-coded Waits (`page.waitForTimeout`)

| Use case | Preferred replacement |
|----------|-----------------------|
| DOM element readiness | `locator.waitFor()` / `page.waitForSelector` |
| Network activity | `page.waitForResponse` / `page.waitForRequest` |
| Assertion-driven | `expect(locator).toBeVisible()` / `.toBeEnabled()` |

---

## `test.only` / `test.skip` Left In

- **`test.only`**: Remove the `.only` modifier unconditionally.
- **`test.skip`**: Remove if accidental. If intentional (known flake), keep `.skip` and add a `// TODO: re-enable — <reason>` comment; note the decision in the resolution summary.

---

## Missing `await` on Async Playwright Calls

Add `await` before the call. In the same pass, scan the entire enclosing `test()` / helper method for any other missing `await`'s.

---

## Brittle Selectors

Migrate to a robust selector in this priority order:
1. `getByRole` with accessible name
2. `getByLabel` / `getByPlaceholder`
3. `getByTestId` (`data-testid` attribute)
4. `getByText` — only for static, non-translatable content

Never introduce new index-based, CSS class, or XPath selectors.

---

## Duplicated Auth / Token Logic

Move the logic to the appropriate shared auth module:
- **UI tests**: `ui/support/domain/auth/`
- **API tests**: `api/support/shared/auth/`

Replace the duplicate call site with an import of the shared helper.

---

## Hard-coded Sensitive Values

Replace with `process.env.<VAR_NAME>` and add a comment:
```ts
// Set via CI secret or local .env — do NOT commit the value
```
Do **not** write the actual secret value anywhere.

---

## Logic Issues (Wrong Assertions, Missing Error Handling, Type Mismatches)

Apply the minimal fix that makes the assertion or error boundary correct. Prefer narrow, targeted
changes; do not refactor surrounding code.

---

## Spelling / Typos in Identifiers or Comments

Rename the identifier consistently within the file. If the symbol is exported and used in other
files, identify all call sites with a repo search and rename them too before applying the fix.

---

## Naming Convention Violations

Rename to match the expected casing:

| Target | Convention |
|--------|------------|
| File names | `kebab-case` |
| Variables / functions | `lowerCamelCase` |
| Classes / interfaces / types / enums | `PascalCase` |

Update all import paths if a file is renamed.

---

## Documentation — JSDoc Missing or Stale

Add or update the `/** ... */` block immediately above the exported function / class / method to
reflect its current signature, purpose, parameters (`@param`), and return type (`@returns`).
