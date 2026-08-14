# Report Format

Use this template verbatim when producing the final output in Step 5 of the workflow.
Types must match the `FixSummary` model defined in `../templates/fix-summary.ts`.

---

## Fix Review Comments — Summary

### Static Analysis (post-fix)

- **TypeScript errors**: `<count>` | **ESLint errors**: `<count>` | **ESLint warnings**: `<count>`

List any new errors introduced by the fixes: `<file>:<line> - <message>`

---

### Resolved Findings

| # | Severity | File | Line | Fix Applied |
|---|----------|------|------|-------------|
| 1 | 🔴 | `path/to/file.ts` | 42 | Removed unused import `Foo` |
| - | - | - | - | - |

---

### Skipped / Deferred Findings

List findings intentionally not fixed in this session:

| # | Severity | File | Reason |
|---|----------|------|--------|
| 3 | 🟢 | `path/to/file.ts` | Requires design discussion — noted with TODO |

Omit this section if nothing was skipped.

---

### Remaining Issues

List issues that **could not** be fully resolved automatically (e.g. require a schema change, a
missing environment variable definition, or a team decision):

- **`<file>`** — `<description>`. _Suggested next step_: `<action>`.

Omit this section if everything was resolved.

---

## Formatting Rules

| Rule | Detail |
|------|--------|
| File path | Workspace-relative, no leading `./` |
| Line reference | 1-based; omit if the finding applies to the whole file |
| Fix Applied | One line describing what changed, not why it was wrong |
| Severity mapping | `must-fix` → 🔴, `should-fix` → 🟡, `consider` → 🟢 |
