# Report Format

Use these templates verbatim when producing the Step 4 output. Types must match the `DebugReport` model in `../templates/debug-report.ts`.

---

## Per-test Classification Table

```
PER-TEST CLASSIFICATION
| Test | Spec | Category | Key signal |
|------|------|----------|------------|
| Get contact data | rx.spec.ts | Env Issue | 500 ETIMEDOUT (downstream timeout) |
| Get patient coverage data | rx.spec.ts | Env Issue | 500 ETIMEDOUT (downstream timeout) |
```

---

## Aggregate Summary

```
FAILURE SUMMARY (N tests failed)
| Category     | Count | Tests                                      |
|--------------|-------|--------------------------------------------|
| App Issue    | 0     | -                                          |
| Env Issue    | 4     | contact data, patient coverage, pref, network |
| Data Issue   | 0     | -                                          |
| Flaky Test   | 0     | -                                          |
| Script Issue | 0     | -                                          |

Dominant cause: ENV ISSUE — all 4 failures share the same root cause.

Shared evidence:
- All 4 hit /my/rx/v1/patient-profile/* endpoints
- All returned 500 with body: "ETIMEDOUT" (downstream dependency timeout)
- x-amzn-requestid present → requests reached API Gateway
- Auth0 token obtained successfully — not an auth problem
```

---

## Multi-category Banner

When failures span more than one category, prepend this before the tables:

```
Two distinct problems detected:
1. ENV ISSUE (4 tests) — fix this first
2. DATA ISSUE (2 tests) — address after env recovers
```

---

## Proposed Fix Block (Step 6)

```
PROPOSED FIX
Category: <Category>
Problem: <One or two sentences — exactly what went wrong>

Fix:
  File: <workspace-relative path>
  Change: <before -> after>
  (or: "No code change needed — re-run after the environment recovers")

Apply this fix? (yes / no / show diff first)
```

Wait for confirmation before making any file edits. One fix at a time — never batch speculative changes.

---

## Formatting Rules

| Rule | Detail |
|------|--------|
| **Test name** | Last element of `t.title` array from JSON report |
| **Spec path** | Workspace-relative, no leading `./` |
| **Category label** | Title-case matching the `FailureCategory` union in `debug-report.ts` |
| **Key signal** | ≤ 60 characters; must cite the concrete evidence (status code, error string, etc.) |
| **Zero counts** | Show `-` in the Tests column, not an empty cell |
