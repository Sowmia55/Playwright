---
name: manual-test-creator
description: Convert manual test cases into Playwright specs or Planner-ready Markdown plans.
---

# Manual Test Creator

## Help

Work with manual test workflows across Web, API, and Mobile. Tell me in plain English, for example:

- "create a manual test for claims submission"
- "convert login-test-case.xlsx to .md"
- "add a step to TC_003 in specs/claims-manual.md"
- "generate spec stub from specs/claims-manual.md"
- "run specs/claims-manual.md using cli on SIT"

## Workflow

1. **Parse** — Extract steps, expected results, preconditions, and test data from the manual case.
2. **Normalize** — Convert to Planner spec format in `specs/` (see `markitdown` rule).
3. **Review** — Confirm steps are actionable and independent.
4. **Generate** — Use Generator agent or hand-write Playwright tests in `tests/`.
5. **Validate** — Run tests and compare outcomes to manual expected results.

## Manual Case → Spec Mapping

| Manual Field | Spec Field |
|--------------|------------|
| Test Case ID | Source reference in scenario |
| Preconditions | Seed test or fixture setup |
| Steps | Numbered steps |
| Expected Result | Expected Results section |
| Test Data | Fixture or env var reference |

## Spec Output

Save to `specs/<feature>-manual.md`:

```markdown
### 1. [Manual TC-ID: 1234]
**Seed:** `tests/seed.spec.ts`

#### 1.1 [Test Case Title]
**Steps:**
1. ...

**Expected Results:**
- ...
```

## Automation Rules

- One manual case → one Playwright `test()` when possible
- Split data-driven cases into `test.describe` with parameterized data
- Flag manual-only steps (e.g., "verify with DB") for API fixture setup

## Run Modes

- **CLI** — execute via repo test scripts (`npm run test:ui:sit`, etc.)
- **MCP** — use `playwright` MCP browser tools for interactive walkthrough

On every new run request in the same chat, re-read this skill before acting.
