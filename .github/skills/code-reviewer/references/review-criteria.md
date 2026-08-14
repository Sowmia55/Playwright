# Review Criteria

## Unused Code

- Imported symbols never referenced in the file
- Variables, constants, or functions declared but not used
- Dead code paths that can never be reached
- Test helpers or fixtures imported but not exercised in any `test()` block

---

## UI Page-Interaction Utils & Fixtures (all UI domains)

When the diff touches `ui/support/domain/**`, `ui/support/fixtures/**`, or `ui/tests/**`, apply the full checklist in **`.cursor/rules/ui-page-util-fixtures.mdc`** (canonical source).

Promote `FIXTURE-ARCH` lines from Step 1 (`fixture-architecture-check.sh` via `static-analysis.sh`) to should-fix findings with category `fixture-architecture`.

---

## Anti-patterns & Style (TypeScript / Playwright)

- `any` types where a proper interface or generic exists
- Non-null assertions (`!`) that mask potential runtime errors
- Hard-coded waits (`page.waitForTimeout`) instead of condition-based waits
- `waitForNetworkIdle` or other deprecated Playwright APIs
- `test.only` or `test.skip` accidentally left in
- Missing `await` on async Playwright calls
- Brittle selectors (text-based, index-based, CSS classes) — prefer role/label/`data-testid`
- Auth0 / token logic duplicated outside of `ui/support/auth/` or `api/support/shared/auth/`
- Sensitive values (tokens, passwords) hard-coded instead of read from `process.env`

---

## Logic Issues

- Assertions that always pass (e.g., comparing a value to itself)
- Missing or incorrect error handling at system boundaries (user input, external API calls)
- Type mismatches between what an API returns and what the test asserts
- Data-registry entries that reference environments (`sit` / `dev` / `reg`) inconsistently
- Intercepted API responses read before the `navigate()` call that triggers them

---

## Code Quality Improvements

- Repeated logic that could be moved to an existing helper in `@support/helpers/` or `@support/shared/`
- Long test bodies that could benefit from helper methods on a fixture class
- Missing explicit return types on exported functions
- `describe` blocks or test titles that don't clearly describe the expected behaviour

---

## Documentation

- Exported or public functions/methods added in the diff should have a JSDoc/TSDoc comment (`/** ... */`) describing purpose, parameters, and return value.
- If an existing function was modified (signature, behaviour, or return type changed), verify its existing doc comment was updated to match — flag it under Consider if the comment is now stale or missing.

---

## Spelling

- Typos in variable names, function names, class names, comments, and string literals
- Misspelled Playwright or TypeScript API names (e.g. `getByRolee`, `expext`)
- Inconsistent or misspelled acronyms / domain terms (e.g. `Covarge`, `Directroy`)

---

## Naming Conventions

- **File names**: compare the new file's casing and delimiter style against sibling files in the same directory. The repo uses kebab-case for most files (e.g. `data-registry.ts`, `coverage-data-provider.ts`); flag any divergence (e.g. `DataRegistry.ts`, `dataRegistry.ts`).
- **Variables & functions**: must follow `lowerCamelCase` — flag `PascalCase` or `snake_case` identifiers that are not class/type/interface/enum names.
- **Classes, interfaces, types, enums**: must follow `PascalCase`.
- **Test-data keys in data-registry files**: check that keys are consistent with other entries in the same file (`lowerCamelCase` is the established pattern).
- When unsure, look at 2–3 similar files in the same directory before flagging.
