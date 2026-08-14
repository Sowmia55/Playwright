# {{TC_ID}}: {{TEST_NAME}}

**Type:** API
**Environment:** SIT | REG
**Test User / Credentials:** {{TEST_USER}}
**Tags:** {{TAGS}}
**Domain:** {{DOMAIN}}
**Created:** {{DATE}}

---

## Preconditions

{{PRECONDITIONS}}

---

## Test Steps

1. Obtain an auth token for `{{TEST_USER}}` via the SSO / token exchange flow on the target environment.

> **[MANUAL CHECK]** Verify that a valid Bearer token is returned with no 401 error.

2. **Request:** `{{HTTP_METHOD}} {{ENDPOINT_PATH}}`
   - Headers: `Authorization: Bearer <token>`, `Content-Type: application/json`
   - Body (if applicable):
   ```json
   {{REQUEST_BODY}}
   ```

> **[MANUAL CHECK]** Verify the request reaches the correct environment gateway (not a cached/mock response).

3. **Expected Response:** HTTP `{{STATUS_CODE}}`
   - Field `{{FIELD_NAME}}` equals `{{EXPECTED_VALUE}}`
   - Metadata assertion: `{{METADATA_ASSERTION}}`

> **[MANUAL CHECK]** Confirm the response body matches the documented schema in Confluence/Swagger.

4. {{STEP_4}}

---

## Expected Results

| Step | Expected Outcome |
| ---- | ---------------- |
| 1 (MANUAL CHECK) | Bearer token returned, HTTP 200 from token endpoint |
| 3 (MANUAL CHECK) | Response HTTP {{STATUS_CODE}} with correct field values |
| 4 | {{STEP_4_EXPECTED}} |

---

## Notes

This test has no browser automation layer.

To execute programmatically, use the API support layer at `api/support/domain/{{DOMAIN}}/`.
For automated coverage, see the corresponding CI smoke spec in `api/tests/ci-smoke/`.

Playwright MCP does not apply to API-only tests.
