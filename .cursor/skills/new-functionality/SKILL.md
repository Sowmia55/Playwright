---
name: new-functionality
description: Add Playwright test coverage for new features using Planner → Generator workflow. Use when a new feature ships and needs specs, plans, and automated tests.
---

# New Functionality Test Coverage

## Workflow

1. **Understand** — Read feature requirements, acceptance criteria, and UI designs.
2. **Plan** — Run Planner agent with seed test to produce `specs/<feature>.md`.
3. **Review** — Human approves the plan (scope, edge cases, permissions).
4. **Generate** — Run Generator to create tests in `tests/<feature>/`.
5. **Extend POM** — Add page objects in `pages/` for new UI.
6. **Heal & verify** — Fix failures with Healer; run full affected suite.
7. **PR** — Submit tests with traceability comments and coverage notes.

## Checklist

```
- [ ] Spec plan in specs/<feature>.md reviewed
- [ ] Page objects added/updated in pages/
- [ ] Happy path automated
- [ ] Error/validation paths covered
- [ ] Permission scenarios (if applicable)
- [ ] Tests pass: npx playwright test tests/<feature>/
- [ ] No secrets in committed files
```

## File Naming

```
specs/claims-submission.md
pages/claims-submission.js
tests/claims/submit-claim.spec.js
```

## Scope Control

- Test the feature behavior, not unrelated regressions
- Prefer API setup for test data; UI only for what you're testing
- Link to requirement ID in spec and test header comments
