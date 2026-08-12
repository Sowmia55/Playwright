---
name: test-debugger
description: Debug failing or flaky Playwright tests using traces, MCP tools, and systematic isolation. Use when tests fail, behave inconsistently, or need root-cause analysis.
---

# Test Debugger

## Debug Workflow

1. **Reproduce** — Run the failing test in isolation:
   ```bash
   npx playwright test tests/<file> -g "<test name>" --project=chromium
   ```
2. **Inspect artifacts** — Open trace, screenshot, and video from `test-results/`.
3. **Step debug** — `npx playwright test --debug <file>`
4. **MCP debug** — Use `test_debug` and `browser_snapshot` when MCP is available.
5. **Fix** — Apply Healer principles; re-run until stable.

## Common Failure Types

| Symptom | Likely Cause | Fix |
|---------|--------------|-----|
| Timeout on click | Locator changed or element hidden | Update locator; check overlay/modal |
| Assertion mismatch | App text/URL changed | Update expected value |
| Flaky pass/fail | Race condition | Use `toBeVisible` not `isVisible`; avoid fixed waits |
| Auth failure | Expired storageState | Regenerate auth setup |
| 404 on goto | Wrong baseURL or env | Check `playwright.config.js` and env vars |

## Trace Analysis

```bash
npx playwright show-trace test-results/<folder>/trace.zip
```

Review: actions timeline, network tab, console errors, DOM snapshots at failure.

## Isolation Techniques

- Run single project: `--project=chromium`
- Run headed: `--headed` to watch execution
- Add `await page.pause()` temporarily in debug mode
- Use `test.describe.configure({ retries: 0 })` to avoid retry masking

## When to Escalate

- Failure reproduces only on webkit/firefox → browser-specific issue
- Failure only on CI → check workers, env vars, timing
- Consistent failure after app deploy → likely product regression, use `test.fixme()` with comment

## MCP Tools

- `test_run` — execute and capture failures
- `test_debug` — pause on failure for inspection
- `browser_generate_locator` — suggest resilient locators
- `browser_snapshot` — accessibility tree for current state
