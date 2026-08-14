# Classification Guide

## Categories

Assign each failing test to **exactly one** category using the table below. Types are defined in `../templates/debug-report.ts`.

| Category | When to use |
|----------|-------------|
| **App Issue** | Business-layer 5xx (service ran but threw); wrong response body failing assertion; UI element missing or changed |
| **Env Issue** | `ECONNREFUSED` / `ENOTFOUND` / SSL error; infrastructure `ETIMEDOUT` in response body; entire microservice returns 500; no `trace.zip` (setup failure); Auth0 token endpoint unreachable |
| **Data Issue** | `404` on a member-specific endpoint; stale `ssoId` in data-registry; `400` on a known-good endpoint; assertion fails because test-data values drifted |
| **Flaky Test** | `waitFor` / locator timeout with no HTTP failure; passes on retry; race condition; missing explicit `state` or `timeout` on a wait |
| **Script Issue** | Assertion logic is wrong (e.g. checking the wrong field/status); missing `await`; hardcoded value that no longer matches; wrong endpoint URL or HTTP method; TypeScript compile error in the spec or support file; test setup/teardown bug that corrupts state for subsequent steps |

---

## 500 Disambiguation — App Issue vs Env Issue

A `500` is the most common ambiguous signal. Work through this decision tree before assigning:

```
Got a 500?
│
├─ Step 1: Read the response body in resources/
│   ├─ Contains "ETIMEDOUT", "ECONNREFUSED", or "upstream connect error"
│   │   → Microservice reached gateway but downstream timed out
│   │   → CLASSIFY: Env Issue
│   │   → TELL USER: "SIT infra problem — re-run after env recovers"
│   │
│   ├─ Contains a business error (e.g. "Invalid member", "Unexpected error in <Service>")
│   │   → Service ran but threw an unhandled exception
│   │   → CLASSIFY: App Issue
│   │   → TELL USER: "Service regression — check recent deploys or raise with backend team"
│   │
│   └─ No body / empty body
│       → Request never reached the service
│       → CLASSIFY: Env Issue
│
├─ Step 2: Check all endpoints
│   ├─ Do ALL endpoints of the same microservice return 500?
│   │   YES → Entire service is down → Env Issue
│   │   NO  → Single endpoint regression → App Issue
│   │
└─ Step 3: Check response headers
    ├─ Is 'x-amzn-requestid' in response headers?
    │   YES → Request reached API Gateway → lean App Issue
    │   NO  → Request never reached gateway → lean Env Issue
```

---

## Diagnosis — Follow-up Checks per Category

### Env Issue

Verify environment variables are populated:

```bash
grep -E "DIGITAL_GATEWAY_URL|BASE_URL|UI_BASE_URL" api/configs/.env* ui/configs/.env* 2>/dev/null | head -20
```

Check Auth0 config keys exist (values redacted):

```bash
grep -i "auth0\|client_id\|client_secret" api/configs/.env* 2>/dev/null | sed 's/=.*$/=<redacted>/'
```

### App Issue

Check recent changes to the failing domain:

```bash
git log --oneline -10 -- api/support/domains/<domain>/ ui/support/domain/<domain>/
```

Also read the API class method and response model — check if the actual response shape matches the TypeScript interface.

### Data Issue

Find the `ssoId` in use:

```bash
grep -r "ssoId" api/fixtures/<domain>/ ui/fixtures/<domain>/ 2>/dev/null
```

Check whether alternative test users exist in `data-registry.ts`.

### Flaky Test

```bash
grep -n "waitFor\|\.click\|\.fill\|\.locator" <spec-file>
grep -r "retries" playwright.api.config.ts playwright.ui.config.ts 2>/dev/null
```

Look for waits without explicit `state: 'visible'` or `timeout` overrides.

### Script Issue

Inspect failing assertions:

```bash
grep -n "expect\|assert\|toEqual\|toBe\|toContain\|toMatch" <spec-file>
```

Check for TypeScript compile errors:

```bash
npx tsc --noEmit 2>&1 | head -40
```

Review recent changes:

```bash
git log --oneline -10 -- <spec-file> <support-files>
git diff HEAD~1 -- <spec-file> <support-files>
```

Look for: wrong field name in assertion, missing `await`, hardcoded expected value that drifted, wrong HTTP method or URL built in the support class.
