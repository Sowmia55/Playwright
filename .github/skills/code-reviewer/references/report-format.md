# Report Format

Use this template verbatim when producing the final output in Step 5 of the workflow.
Severity labels must match the `Severity` type defined in `../templates/review-report.ts`.

---

## Code Review Summary

### Static Analysis

- **TypeScript errors**: `<count>` | **ESLint errors**: `<count>` | **ESLint warnings**: `<count>`

List each error/warning: `<file>:<line> - <message>`

---

### Review Findings

Group all findings by severity. Omit a section if there are no findings at that level.

#### Must Fix — correctness / security

- `<file>:<line>` — description

#### Should Fix — quality / maintainability

- `<file>:<line>` — description

#### Consider — improvements / style

- `<file>:<line>` — suggestion

---

### Action Items

Numbered checklist ordered by priority (must-fix first, then should-fix, then consider):

1. ...
2. ...
3. ...

---

## Formatting Rules

| Rule | Detail |
|------|--------|
| File path | Workspace-relative, no leading `./` |
| Line reference | 1-based; omit if the finding applies to the whole file |
| Description length | One line; expand only when the issue is non-obvious |
| Severity mapping | `must-fix` -> red, `should-fix` -> yellow, `consider` -> green |
| Static analysis overlap | Note `(also reported by tsc/eslint)` instead of duplicating |
