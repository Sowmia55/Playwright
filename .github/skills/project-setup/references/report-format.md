# Report Format

Use this template verbatim when producing the final output in Step 7 of the workflow.
Status values must match the `StepStatus` type defined in `../templates/setup-report.ts`.

---

## Setup Summary

### Environment

- **OS**: `<detected OS>`
- **Node.js**: `<version>` — ✅ OK / ❌ Requires 18+
- **npm**: `<version>` — ✅ OK / ❌ Not found
- **Playwright CLI (global)**: `<version or "not installed">` — ✅ OK / ❌ Not found

---

### Step Results

| Step | Status | Notes |
|------|--------|-------|
| Node.js >= 18 | ✅ Pass / ❌ Fail | version found |
| npm present | ✅ Pass / ❌ Fail | version found |
| `npm install` | ✅ Pass / ❌ Fail | any errors |
| Playwright CLI global install | ✅ Pass / ❌ Fail | version confirmed |
| Browser install | ✅ Pass / ❌ Fail | any errors |
| Env files present | ✅ Pass / ⚠️ Partial / ❌ Fail | missing files listed |
| `npm run type:check` | ✅ Pass / ❌ Fail | error count |

---

### Action Items

Numbered checklist for any failed steps, ordered by priority:

1. ...
2. ...
3. ...

Omit this section entirely if all steps passed.

---

### Next Steps

After a fully green setup:

```bash
# Quick smoke test
env -u PLAYWRIGHT_BROWSERS_PATH npm run test:smoke -- --reporter=line

# Run UI tests (example)
env -u PLAYWRIGHT_BROWSERS_PATH npm run test:ui:sit -- tests/seed.spec.ts --reporter=line

# Run API tests (example)
env -u PLAYWRIGHT_BROWSERS_PATH npm run test:api:sit -- tests/api-test/ --reporter=line
```

On Windows PowerShell, replace `env -u PLAYWRIGHT_BROWSERS_PATH` with `$env:PLAYWRIGHT_BROWSERS_PATH = $null`.

---

## Formatting Rules

| Rule | Detail |
|------|--------|
| Status icons | ✅ = pass, ❌ = fail, ⚠️ = partial |
| Error display | Always include the first 10 lines of the raw error output |
| Version display | Use the raw output of `--version` (e.g. `10.8.2`, not "npm latest") |
| Missing env files | List each missing file path on its own line |
| Action items | Each item must reference a specific command or troubleshooting section |
