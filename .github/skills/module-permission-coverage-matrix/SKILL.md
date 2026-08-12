---
name: module-permission-coverage-matrix
description: Build and audit role-based permission coverage across application modules.
---

# Module Permission Coverage Matrix

## Help

Tabular module-wise permission, functionality, and code-surface coverage. Tell me in plain English, for example:

- "build a permission matrix for claims"
- "check module coverage for dashboard"
- "scan functionality gaps for rx"
- "list all modules with missing permission tests"

## Purpose

Ensure every module × role combination has explicit test coverage for allowed and denied access.

## Matrix Template

| Module | Admin | Member | Guest | Provider | Notes |
|--------|-------|--------|-------|----------|-------|
| Dashboard | ✅ R/W | ✅ R | ❌ | ✅ R | |
| Claims | ✅ R/W | ✅ R | ❌ | ✅ R | PHI |
| Settings | ✅ R/W | ✅ R (own) | ❌ | ❌ | |

Legend: R = read, W = write, ❌ = denied

## Test Design

For each cell, create tests:

1. **Allowed** — User can access and perform permitted actions
2. **Denied** — User sees error, redirect, or empty state (not a 500)
3. **Edge** — Partial permissions (read but not write)

## Playwright Implementation

```typescript
test.describe('Claims module permissions', () => {
  test('member can view claims list', async ({ page }) => {
    // login as member via fixture
    await expect(page.getByRole('heading', { name: 'Claims' })).toBeVisible();
  });

  test('guest cannot access claims', async ({ page }) => {
    await page.goto('/claims');
    await expect(page).toHaveURL(/login|unauthorized/);
  });
});
```

## Workflow

1. List all modules and roles from requirements
2. Fill the matrix with current coverage status
3. Identify empty cells → create specs in `specs/permissions-<module>.md`
4. Automate highest-risk gaps first
5. Re-audit after each release

## Data

Use role-specific test accounts from `my-cigna-data` skill — never production accounts.

## Cigna Scripts

```bash
bash .github/skills/module-permission-coverage-matrix/scripts/check-module-coverage.sh list
bash .github/skills/module-permission-coverage-matrix/scripts/check-module-coverage.sh <module>
bash .github/skills/module-permission-coverage-matrix/scripts/scan-functionality-gaps.sh <module>
bash .github/skills/module-permission-coverage-matrix/scripts/check-module-coverage.sh all
bash .github/skills/module-permission-coverage-matrix/scripts/scan-functionality-gaps.sh all
```

References (Cigna repos):
- Test-case tables: `.github/skills/module-permission-coverage-matrix/references/module-test-matrix.md`
- Code-to-automation mapping: `.github/skills/module-permission-coverage-matrix/references/code-automation-mapping.md`
