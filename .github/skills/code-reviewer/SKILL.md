---
name: code-reviewer
description: Review Playwright test code for quality, maintainability, and best practices.
---

# Code Reviewer

## Help

Pre-push code review for Playwright changes. Tell me in plain English, for example:

- "review my changes"
- "code review before push"
- "review the diff in tests/demo/"
- "check fixture architecture on this PR"

UI changes: also apply `.cursor/rules/ui-page-util-fixtures.mdc`.

## Review Checklist

### Correctness
- [ ] Tests assert the right business outcome
- [ ] Edge cases and negative paths covered where relevant
- [ ] No false positives from overly loose matchers

### Playwright Best Practices
- [ ] Semantic locators (`getByRole`, `getByLabel`, `getByTestId`)
- [ ] No `waitForTimeout` or `networkidle`
- [ ] Web-first assertions with auto-retry
- [ ] Tests pass in isolation

### Structure
- [ ] Page objects in `pages/` (this repo) or util classes + fixtures (Cigna `ui/support/**`) — thin, no assertions
- [ ] Specs in `tests/` or `ui/tests/` — behavior-focused names
- [ ] No duplicated setup — use fixtures when shared
- [ ] Traceability comments (`// spec:`, `// seed:`) on generated tests

### Security
- [ ] No hardcoded credentials or PHI
- [ ] Env vars for secrets and URLs

## Feedback Format

- **Critical** — Must fix before merge (broken test, security issue, flaky pattern)
- **Suggestion** — Improve maintainability or clarity
- **Nice to have** — Optional polish

## Process

1. Read the diff and related spec/plan files
2. Run affected tests via repo scripts (see `.cursor/rules/playwright-test-execution.mdc`):
   ```bash
   env -u PLAYWRIGHT_BROWSERS_PATH npm run test:ui:sit -- <file> --reporter=line
   ```
3. Cigna repos: run `bash .github/skills/code-reviewer/scripts/fixture-architecture-check.sh` when UI support code changes
4. Provide specific line-level feedback with fix suggestions
