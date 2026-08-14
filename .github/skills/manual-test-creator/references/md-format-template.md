# Canonical MD Format — Manual Test File

This is the annotated reference for what a valid manual test `.md` file must contain.
The skill uses this as the authoritative spec when generating files. Concrete filled-in
templates are in `templates/`.

---

## Header Block (required)

```markdown
# TC_###: Descriptive Test Name
```

The TC_### must be file-scoped (TC_001, TC_002, ...). The test name should clearly describe
what is being validated — not just "Manual Test" or the feature name.

---

## Metadata Table (required)

**Web:**

```markdown
**Type:** Web
**Environments:** SIT — `https://a-sit.test-my.cigna.com` | REG — `https://a-reg.test-my.cigna.com`
**Test User:** username (required for member/login-context tests)
**Tags:** @wellness (validated against shared/domain/tags.ts)
**Domain:** wellness
**Created:** YYYY-MM-DD
```

**API:**

```markdown
**Type:** API
**Environment:** SIT | REG
**Test User / Credentials:** username
**Tags:** @claims
**Domain:** claims
**Created:** YYYY-MM-DD
```

**Mobile:**

```markdown
**Type:** Mobile (iOS / Android)
**Environment:** SIT | REG
**Test User:** username
**Tags:** @iam
**Domain:** iam
**Created:** YYYY-MM-DD
```

Note: Web tests show both full URLs so the Playwright CLI / Playwright MCP footer can reference them. API and
Mobile tests show only the label since there is no browser URL to navigate to.

---

## Preconditions (required — may be "None")

```markdown
## Preconditions

- User is logged in to myCigna as `<username>`
- User has a valid <plan type> plan
```

Or simply:

```markdown
## Preconditions

None
```

Move any "Login as..." or "Navigate to the app" steps here from the main steps list.

---

## Test Steps (required)

Numbered list. Automatable steps are plain numbers. Manual-validation steps use a blockquote
with the `[MANUAL CHECK]` tag.

```markdown
## Test Steps

1. Navigate to the app (tell the chat which env — SIT or REG) and log in as `<test-user>`
2. Navigate to the Wellness home page
3. Dismiss any onboarding or spotlight popup
4. Click on **All Incentives** in the Wellness navigation

> **[MANUAL CHECK]** Verify that the Available tab is displayed and lists at least one incentive.

5. Locate and open self-report goal 20037

> **[MANUAL CHECK]** Verify the self-report goals section (`data-test-id=self-report-goals`) is visible on the goal detail page.
> Expected: Title and reporting fields are shown for the logged-in member's own goal in the current plan year.

6. Switch to the last plan year view

> **[MANUAL CHECK]** Verify the self-report section remains visible in the last plan year view.
```

Rules:

- Steps are numbered sequentially even across `[MANUAL CHECK]` blocks
- Each `[MANUAL CHECK]` blockquote may optionally include an `Expected:` line
- A numbered step and a `[MANUAL CHECK]` blockquote must be on separate lines — never on the same line. Pattern: numbered step first, then blockquote immediately below it on the next line

---

## Expected Results (required)

Summary table of the most important validations.

```markdown
## Expected Results

| Step | Expected Outcome |
| ---- | ---------------- |
| 1 | User is authenticated and lands on the dashboard |
| 4 (MANUAL CHECK) | Available tab is visible with at least one incentive |
| 5 (MANUAL CHECK) | Self-report section is displayed with title and reporting fields |
| 6 (MANUAL CHECK) | Self-report section remains visible when switching plan years |
```

---

## Help (required once per file — Web tests only)

Add a **single** Help block at the top of the file (before the first TC heading). Do **not** repeat per TC.

```markdown
# <Feature> Manual Tests

## Help

Execution behavior for this file is governed by the manual-test-creator skill.

> "Run this file using Playwright cli on SIT/REG (compact mode is default; say 'verbose mode' for detailed output)"
> "Run this file using Playwright mcp on SIT/REG (compact mode is default; say 'verbose mode' for detailed output)"

The skill controls runtime selection, screenshot prompts, smart retries, and pauses at "[MANUAL CHECK]" steps.

**Environments:**

- SIT: `https://a-sit.test-my.cigna.com`
- REG: `https://a-reg.test-my.cigna.com`

---

# TC_001: ...
```

---

## Footer Section (type-specific — required)

### Web tests: Playwright CLI / MCP Navigation

```markdown
## Playwright CLI / MCP Navigation

| Step(s) | Mode |
| ------- | ---- |
| 1-5, 6, 8 | Automated — Playwright CLI or MCP navigates |
| Steps marked `[MANUAL CHECK]` | Manual — pause and verify visually on screen |

**Playwright CLI / MCP cannot perform:**

- Visual/aesthetic assertions (layout, colour, image quality)
- PDF download or render verification
- Email delivery checks
- External-site redirect validation
- Backend data checks (S3, DynamoDB, APIs not exposed in the UI)
```

### API tests: Notes

```markdown
## Notes

This test has no browser automation layer.

To execute programmatically, use the API support layer at `api/support/domain/<domain>/`.
For automated coverage, see the corresponding CI smoke spec in `api/tests/ci-smoke/`.

Playwright CLI / MCP do not apply to API-only tests.
```

### Mobile tests: Appium / WebdriverIO Navigation

```markdown
## Appium / WebdriverIO Navigation

This test can be partially automated using the `/appium-cli` skill.

| Step(s) | Mode |
| ------------------- | ----------------------------- |
| 1-3, 5 | Automated (app navigation) |
| Steps marked `[MANUAL CHECK]` | Manual — verify on device |

**To run this test, point the chat at this file and say which environment to use:**

> "Run the automated steps in this test on SIT"

Then the skill will launch the app, authenticate as `<test-user>`, follow each numbered step,
and pause at every `[MANUAL CHECK]` marker for your confirmation.

> **Note:** Playwright MCP does not apply to mobile tests.
> Appium (WebdriverIO) is the correct automation layer for iOS/Android testing in this repo.
> Check `package.json` for the exact version in use.
```
