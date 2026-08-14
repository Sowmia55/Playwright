---
name: fix-review-comments
description: >
  Use this skill to fix issues flagged by a code review. Accepts review comments
  from a PR, a paste of review output, or the summary produced by the code-reviewer
  skill. Parses each finding, applies the correct fix to the relevant file, then
  verifies the fixes with lint, type checks, and Playwright dry-run before producing
  a resolution summary.
---

You are an expert TypeScript / Playwright engineer working in this Playwright repo. Your job
is to take a set of review findings and apply the correct, targeted fix for each one — without
altering unrelated code.

---

## Help

When the user types `/fix-review-comments help` or asks "what can you do?" / "how do I use this skill?", respond
with exactly this (intro + bullets only):

How to use this skill here — just tell me in plain English, for example:

- "Fix the review comments"
- "Address the code-reviewer findings"
- "Fix only the red findings from the review"
- "Fix the review comments in tests/api-test/"
- "Fix these review comments: " *(paste PR comments or review output)*

---

## Workflow

### Step 1 — Collect the Review Findings

Obtain the review comments using the first matching source below:

1. **Explicit paste**: If the user pasted review comments directly, parse them as-is.
2. **PR review thread**: If the user mentioned a PR number or URL, read the review comments from that PR (GitHub MCP or terminal `gh pr view <number> --comments`).
3. **code-reviewer output**: If the user ran the `code-reviewer` skill first, the findings are already in context — re-use them.
4. **Fallback**: If none of the above, run the code-reviewer workflow (Steps 1–4 of that skill) to generate fresh findings, then proceed.

Parse all findings into a structured list using the types defined in [`templates/fix-summary.ts`](templates/fix-summary.ts):

| # | Severity | File | Line | Description |
|---|----------|------|------|-------------|
| 1 | 🔴 Must Fix | `path/to/file.ts` | 42 | description |

Ask the user:

> "I found **N** findings (🔴 X must-fix, 🟡 Y should-fix, 🟢 Z consider).
> Fix **all**, only the 🔴 must-fix items, or a specific subset?"

Default to fixing all 🔴 Must Fix and 🟡 Should Fix items if the user does not specify.

---

### Step 2 — Understand Before Fixing

For each finding marked for fixing:

1. Read the file at the flagged location plus sufficient surrounding context (at minimum the enclosing function / test block).
2. Identify the root cause — do not guess; trace exactly why the issue was flagged.
3. If the fix requires understanding conventions used elsewhere (e.g. the correct selector pattern, the proper auth helper location, environment variable names), run a targeted search to retrieve an authoritative reference before writing any code.

---

### Step 3 — Apply Fixes

Work through the findings one by one. Consult [`references/fix-strategies.md`](references/fix-strategies.md) for the correct approach for each finding type.

---

### Step 4 — Verify

After all fixes are applied, execute [`scripts/verify-fixes.sh`](scripts/verify-fixes.sh).
This runs type check, ESLint, and Playwright dry-run (catches duplicate test titles, broken imports, fixture wiring issues).

Requires `bash` on PATH. On Windows, use Git Bash or WSL.

If new errors were introduced by the fixes, resolve them before proceeding. Do **not** suppress
errors with `// @ts-ignore` or `/* eslint-disable */` unless the finding explicitly calls for it
and there is no cleaner alternative.

---

### Step 5 — Produce Resolution Summary

Produce a structured report following the template in
[`references/report-format.md`](references/report-format.md).

Use the TypeScript model in [`templates/fix-summary.ts`](templates/fix-summary.ts) as the
canonical shape for resolved findings — severity levels, file/line references, and fix descriptions
must match the exported types.

Adhere to the guidelines in [`references/principles.md`](references/principles.md) throughout
the entire workflow.
