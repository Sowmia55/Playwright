# {{TC_ID}}: {{TEST_NAME}}

**Type:** Mobile (iOS / Android)
**Environment:** SIT | REG
**Test User:** {{TEST_USER}}
**Tags:** {{TAGS}}
**Domain:** {{DOMAIN}}
**Created:** {{DATE}}

---

## Preconditions

{{PRECONDITIONS}}

---

## Test Steps

1. Launch the myCigna mobile app (tell the chat SIT or REG) and log in as `{{TEST_USER}}`
2. {{STEP_2}}
3. {{STEP_3}}

> **[MANUAL CHECK]** Verify that {{EXPECTED_RESULT_1}} is rendered correctly on device.
> Expected: {{EXPECTED_DETAIL_1}}.

4. {{STEP_4}}
5. {{STEP_5}}

> **[MANUAL CHECK]** Confirm that {{EXPECTED_RESULT_2}} shows the expected state.
> Expected: {{EXPECTED_DETAIL_2}}.

---

## Expected Results

| Step | Expected Outcome |
| ---- | ---------------- |
| 1 | App launches, user is authenticated, home screen is shown |
| 3 (MANUAL CHECK) | {{EXPECTED_RESULT_1}} — no crash or blank screen |
| 5 (MANUAL CHECK) | {{EXPECTED_RESULT_2}} matches expected behaviour |

---

## Appium / WebdriverIO Navigation

This test can be partially automated using the `/appium-cli` skill.

| Step(s) | Mode |
| ------- | ---- |
| 1, 2, 4 | Automated (app navigation via Appium) |
| Steps marked `[MANUAL CHECK]` | Manual — verify on physical or emulated device |

**To run this test, point the chat at this file and say which environment to use:**

> "Run the automated steps in this test on SIT"

Then the skill will launch the app on the target environment, authenticate as `{{TEST_USER}}`,
follow each numbered step, and pause at every `[MANUAL CHECK]` marker for your confirmation.

> **Note:** Playwright MCP does not apply to mobile tests.
> Appium (WebdriverIO) is the correct automation layer for iOS/Android testing in this repo.
> Check `package.json` for the exact version in use.
