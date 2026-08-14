# Review Principles

These rules govern the entire code-reviewer workflow from Step 1 through Step 5.

---

## Core Rules

| Principle | Detail |
|-----------|--------|
| **Read-only** | Never edit any file unless the user explicitly asks for a fix. |
| **Be specific** | Always cite file path and line number for every finding. |
| **Be concise** | One line per finding; expand only when the issue is non-obvious. |
| **No false positives** | If you are not confident about a finding, omit it or phrase it as a question rather than a definitive issue. |
| **Respect existing patterns** | Before flagging a style issue, check how similar code is written elsewhere in the repo. For naming conventions, always inspect sibling files in the same directory to confirm the expected casing/delimiter. |

---

## Scoping

- If the user scopes the review to a path (e.g. `api/support/domain/coverages`), restrict **all** steps — file collection, reading, and findings — to that path only.
- Do not surface findings in files outside the requested scope even if those files contain problems.
