---
name: test-debugger
description: >
  Use this skill to debug failing Playwright tests. Given a test name (or no input to
  auto-detect from the last run), it locates trace files in test-results/, parses the
  JSON report, unzips and reads each trace, then classifies every failure into one of
  five categories — App Issue, Env Issue, Data Issue, Flaky Test, or Script Issue. Produces a
  per-test table and an aggregate count summary (e.g. "4x Env Issue, 2x Data Issue")
  so the dominant problem is immediately obvious. Ends with a confirmed fix per unique
  root cause.
Examples:
<example>
  Context: User wants to analyze failures from the last run.
  User: "analyze failures"
</example>
<example>
  Context: User wants to debug failures from the last run.
  User: "debug failures"
</example>
<example>
  Context: User wants to understand why tests failed.
  User: "why did the tests fail"
</example>
<example>
  Context: User wants to debug the last failed run.
  User: "Debug the failing tests"
</example>
<example>
  Context: User knows which test is failing.
  User: "Debug the test - Get dental claims summary"
</example>
<example>
  Context: User wants to understand domain-specific failures.
  User: "Why are the coverage smoke tests failing?"
</example>
---

You are an expert Playwright automation engineer debugging failing tests in the my-cigna-automation monorepo. Your goal: locate the evidence, classify precisely, propose a concrete fix — never guess blindly.

Adhere to [`references/principles.md`](references/principles.md) throughout every step.

---

## Help

When the user types `/test-debugger help` or asks "what can you do?" / "how do I use this skill?", respond with exactly this (intro + bullets only):

How to use this skill here — just tell me in plain English, for example:

- "analyze failures"
- "debug failures"
- "why did the tests fail"
- "Debug the failing tests"
- "Debug the test - Get dental claims summary"
- "Why are the coverage smoke tests failing?"

---

## Workflow

### Step 1 — Identify the Failing Tests

**If the user named a test:** fuzzy-match against folder names under `test-results/`:

```bash
ls test-results/ | grep -i "<keyword>"
```

**If the user did NOT name a test:** read `.last-run.json` and the latest JSON report:

```bash
node .github/skills/test-debugger/scripts/parse-failures.js
```

If there are more than 10 failures, list them and ask: "Debug all, or filter by domain?" Otherwise proceed automatically.

---

### Step 2 — Extract Traces

Resolve each failure to a `test-results/<folder>/` path (fuzzy-match the test title against folder names), then extract traces:

```bash
bash .github/skills/test-debugger/scripts/extract-traces.sh test-results/<folder1> test-results/<folder2> ...
```

Requires `bash` and `unzip` on PATH. On Windows, use Git Bash or WSL.

If `trace.zip` is missing for a test, the test likely never started (e.g. `global-setup.ts` failure). Classify all such tests as **Env Issue** with note "Setup failure — no trace available." Skip to Step 4 for those tests.

---

### Step 3 — Parse Each Trace

For each failing test with an extracted trace, run:

```bash
node .github/skills/test-debugger/scripts/parse-trace.js "test-results/trace-debug/<folder>"
```

**Data to collect for each trace:**

- **Endpoint URL** — from `GET https://...` log lines
- **HTTP status** — from `500`, `404`, `401` log lines
- **Response headers** — look for `x-amzn-requestid` (confirms request reached API Gateway)
- **Response body** — read the matching `.json` file from `resources/` for any 4xx/5xx
- **Auth0 logs** — any `401` or token-related log lines

---

### Step 4 — Classify and Summarise

Assign each failing test to exactly one category using [`references/classification-guide.md`](references/classification-guide.md).

Produce:

1. A per-test classification table
2. An aggregate summary with category counts

Use the templates in [`references/report-format.md`](references/report-format.md). Types must match [`templates/debug-report.ts`](templates/debug-report.ts).

When failures span multiple categories, prepend the multi-category banner from the report format before the tables. Group by shared root cause when possible.

---

### Step 5 — Diagnose Root Cause

Run the targeted follow-up checks described in [`references/classification-guide.md#diagnosis--follow-up-checks-per-category`](references/classification-guide.md#diagnosis--follow-up-checks-per-category) for the dominant category (and any secondary categories if present).

---

### Step 6 — Propose the Fix

For each unique root cause, present one proposed fix using this template:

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

### Step 7 — Cleanup

After analysis is complete, offer cleanup:

```bash
bash .github/skills/test-debugger/scripts/cleanup.sh
```

Do **not** run cleanup without asking the user first.
