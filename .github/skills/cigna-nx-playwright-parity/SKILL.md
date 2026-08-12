---
name: cigna-nx-playwright-parity
description: Maintain parity between Cigna Nx/Cypress tests and Playwright suites.
---

# Cigna Nx Playwright Parity

## Help

Deep parity comparison between migrated Playwright tests and Cypress source. Tell me in plain English, for example:

- "check parity for ui/tests/coverages/medical-accums.spec.ts"
- "verify parity for dashboard quick-links"
- "check parity and fix rx onboarding spec"
- "compare Cypress and Playwright coverage for claims"

## Goal

Ensure Playwright tests cover the same scenarios and behaviors as the legacy Nx/Cypress suite without copying anti-patterns.

## Parity Workflow

1. **Inventory** — List Cypress/Nx specs and map each to a Playwright equivalent.
2. **Compare** — Match scenarios, assertions, test data, and auth setup.
3. **Port** — Rewrite using Playwright POM + fixtures (not Cypress chain syntax).
4. **Verify** — Run both suites against the same environment until coverage matches.
5. **Track** — Maintain a parity matrix (scenario ID → Cypress file → Playwright file).

## Mapping Guide

| Cypress/Nx | Playwright |
|------------|------------|
| `cy.get('[data-testid]')` | `page.getByTestId()` |
| `cy.intercept()` | `page.route()` |
| `cy.session()` | `storageState` + setup project |
| Custom commands | Page object methods or fixtures |
| `beforeEach` login | Auth fixture or `globalSetup` |

## Rules

- Match business assertions, not implementation details
- Do not port flaky `wait` patterns — use Playwright auto-waiting
- Align test data with `my-cigna-data` skill conventions
- Flag intentional gaps (deprecated features, platform-only flows)
- Trace imports and run static analysis when comparing `ui/tests/` to `cigna-nx` Cypress sources

## Output

When asked for parity, produce a table:

| Scenario | Cypress | Playwright | Status |
|----------|---------|------------|--------|

Include an action list for gaps. In fix mode, apply findings and re-run affected specs.
