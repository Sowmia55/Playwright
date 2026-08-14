# {{TC_ID}}: {{TEST_NAME}}

**Type:** Web
**Environments:** SIT — `https://a-sit.test-my.cigna.com` | REG — `https://a-reg.test-my.cigna.com`
**Test User:** {{TEST_USER}}
**Tags:** {{TAGS}}
**Domain:** {{DOMAIN}}
**Created:** {{DATE}}

---

## Preconditions

{{PRECONDITIONS}}

---

## Test Steps

1. Navigate to the app (tell the chat which env — SIT or REG) and log in as `{{TEST_USER}}`
2. {{STEP_2}}
3. {{STEP_3}}

> **[MANUAL CHECK]** Verify that {{EXPECTED_RESULT_1}}.
> Expected: {{EXPECTED_DETAIL_1}}.

4. {{STEP_4}}
5. {{STEP_5}}

> **[MANUAL CHECK]** Verify that {{EXPECTED_RESULT_2}}.
> Expected: {{EXPECTED_DETAIL_2}}.

---

## Expected Results

| Step | Expected Outcome |
| ---- | ---------------- |
| 1 | User is authenticated and lands on the dashboard |
| 3 (MANUAL CHECK) | {{EXPECTED_RESULT_1}} |
| 5 (MANUAL CHECK) | {{EXPECTED_RESULT_2}} |

---

## Playwright CLI / MCP Navigation

| Step(s) | Mode |
| ------- | ---- |
| Example: 1, 2, 4 | Automated — Playwright CLI or MCP navigates |
| Steps marked `[MANUAL CHECK]` | Manual — pause and verify visually on screen |

**Playwright CLI / MCP cannot perform:**

- Visual or aesthetic assertions (layout, colour, image quality)
- PDF download or render verification
- Email delivery checks
- External-site redirect validation
- Backend data checks (S3, DynamoDB, APIs not exposed in the UI)
