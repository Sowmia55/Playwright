---
name: fix-review-comments
description: Address pull request review comments on Playwright tests and framework code.
---

# Fix Review Comments

## Help

Fix issues flagged by a code review. Tell me in plain English, for example:

- "fix the review comments"
- "fix only the red findings"
- "fix these review comments: <paste>"
- "address PR feedback on tests/demo/login.spec.js"

## Workflow

1. **Gather** — List all open review comments (use `gh pr view` / `gh api` if GitHub PR).
2. **Triage** — Group by file; identify quick fixes vs design questions.
3. **Fix** — Apply changes following project rules (`ui-page-util-fixtures`, `playwright-test-healer`).
4. **Verify** — Run affected tests and lint/type checks after each batch of fixes.
5. **Respond** — Note what changed for each comment thread.

## Common Review Fixes

| Comment | Action |
|---------|--------|
| Flaky locator | Switch to `getByRole` / `getByLabel`; use `browser_snapshot` |
| Assertion in POM | Move to spec file |
| Hardcoded credential | Move to env var or fixture |
| Missing negative test | Add scenario to spec + test |
| `waitForTimeout` | Replace with `toBeVisible` / `waitForResponse` |

## Rules

- Address every comment or explain why not (with reviewer agreement)
- Do not expand scope beyond what review requested
- Re-run tests on changed files before pushing (see `playwright-test-execution` rule)
- Keep commit messages reference PR comment intent: `fix: address review — use getByRole for login button`

## PR Commands

```bash
gh pr checks
gh pr view --comments
env -u PLAYWRIGHT_BROWSERS_PATH npm run test:ui:sit -- <changed-specs> --reporter=line
```
