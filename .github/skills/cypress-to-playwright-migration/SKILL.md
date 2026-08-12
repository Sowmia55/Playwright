---
name: cypress-to-playwright-migration
description: Migrate Cypress tests to Playwright with POM and fixtures.
---

# Cypress to Playwright Migration

## Help

Migrate Cypress specs to Playwright using repo conventions. Tell me in plain English, for example:

- "migrate login.cy.ts to Playwright"
- "convert Cypress spec to Playwright for claims"
- "port this Cypress intercept pattern to page.route"

## Migration Steps

1. Read the Cypress spec and identify: setup, actions, assertions, intercepts, custom commands.
2. Create or extend page objects in `pages/` (this repo) or util classes + fixtures in `ui/support/` (Cigna).
3. Write Playwright spec in `tests/` or `ui/tests/` / `api/tests/` using `@playwright/test`.
4. Replace network stubs with `page.route()`.
5. Replace session/auth with `storageState` or fixtures.
6. Run and compare results against Cypress baseline.

## Syntax Mapping

```javascript
// Cypress                          // Playwright
cy.visit('/login')                  await page.goto('/login')
cy.get('[data-cy=user]').click()   await page.getByTestId('user').click()
cy.contains('Submit').click()      await page.getByRole('button', { name: 'Submit' }).click()
cy.intercept('GET', '/api/*')       await page.route('**/api/**', handler)
cy.wait('@alias')                   await page.waitForResponse(...)
cy.should('be.visible')             await expect(locator).toBeVisible()
```

## Anti-Patterns to Avoid

- Do not translate `cy.wait(ms)` to `page.waitForTimeout(ms)`
- Do not chain everything in one giant test — split by scenario
- Do not keep CSS selectors if semantic locators exist

## Verification

```bash
env -u PLAYWRIGHT_BROWSERS_PATH npm run test:ui:sit -- tests/<migrated-file> --reporter=line
```

Document the source Cypress file in a header comment:

```typescript
// migrated-from: cypress/e2e/login.cy.ts
```
