---
name: framework-structure
description: Guide Playwright framework layout, conventions, and extension patterns.
---

# Framework Structure

## Help

Enforces framework layout, file placement, naming, and layering. Tell me in plain English, for example:

- "where should this helper live?"
- "does this follow project structure?"
- "scaffold a sub-feature inside coverages"
- "where do I put API types for claims?"

## This Repo Layout

```
Playwright/
├── .cursor/
│   ├── rules/          # Agent and coding rules
│   └── skills/         # Workflow skills (wrappers)
├── .github/
│   ├── agents/         # Playwright official agent definitions
│   ├── skills/         # Full skill instructions
│   └── workflows/      # CI (playwright.yml)
├── pages/              # Page Object Model classes
├── specs/              # Markdown test plans (Planner output)
├── tests/              # Playwright test specs
│   ├── seed.spec.ts    # Seed test for Planner/Generator
│   ├── demo/           # Demo/tutorial tests
│   └── api-test/       # API tests
├── playwright.config.js
└── package.json
```

## Cigna Monorepo Layout

- `ui/tests/` — UI specs
- `api/tests/` — API specs
- `ui/support/domain/<domain>/` — util classes, selectors
- `ui/support/fixtures/<domain>/` — Playwright fixtures
- `api/support/` — API clients and helpers

## Adding a New Feature Module

1. Create page object: `pages/<feature>.js` (this repo) or util class + fixture (Cigna)
2. Add spec plan: `specs/<feature>.md` (via Planner)
3. Add tests: `tests/<feature>/<scenario>.spec.js` or `ui/tests/<domain>/`
4. Extend fixtures when shared setup is needed

## Conventions

- **pages/** or **ui/support/** — UI interaction only, no assertions
- **tests/** or **ui/tests/** — Behavior descriptions and assertions
- **specs/** — Human-readable plans before automation
- **api-test/** or **api/tests/** — API specs separate from UI specs

## Config

- `testDir: './tests'` in `playwright.config.js` (this repo)
- Browser projects: chromium, firefox, webkit
- HTML reporter; trace on first retry

## Extension Points

- Custom fixtures: `test.extend()` in `fixtures/test.ts` or `ui/support/fixtures/`
- Global setup: add `globalSetup` in config
- Auth: `storageState` + setup project pattern

## Related Skills

- New domain from scratch: `.github/skills/new-functionality/SKILL.md`
- Cypress migration: `.github/skills/cypress-to-playwright-migration/SKILL.md`
- Run/debug tests: `.cursor/rules/playwright-test-execution.mdc`
