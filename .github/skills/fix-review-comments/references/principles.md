# Principles

These rules govern the entire fix-review-comments workflow from Step 1 through Step 5.

---

## Core Rules

| Principle | Detail |
|-----------|--------|
| **Minimal diff** | Change only what is required to fix the flagged issue. Do not clean up surrounding code, add extra comments, or refactor beyond the scope of the finding. |
| **One finding at a time** | Apply fixes sequentially so each change is traceable. |
| **Never introduce regressions** | If fixing one issue would break another part of the file or repo, explain the conflict and ask the user before proceeding. |
| **Trust existing patterns** | Before writing a fix, verify how similar code is handled elsewhere in the repo. Prefer conformity over cleverness. |
| **No secrets** | Never write literal tokens, passwords, or API keys into any file under any circumstances. |

---

## Scope

- Fix only findings that are within the agreed scope (all, must-fix only, or a specific subset confirmed by the user in Step 1).
- Do not fix findings outside that scope even if you notice them while reading a file.

---

## Conflict Resolution

- If two findings in the same file or function conflict (e.g. a rename driven by one finding
  breaks the fix for another), resolve them together in a single edit and note the dependency in
  the summary.
- If a fix requires a change outside the changed-file set (e.g. renaming an exported symbol used
  elsewhere), perform all necessary edits and list every modified file in the resolved findings
  table.

---

## Suppression Policy

Never suppress errors with `// @ts-ignore` or `/* eslint-disable */` unless:
1. The original finding explicitly called for it **and**
2. There is no cleaner alternative available.

When suppression is used, add an inline comment explaining why.
