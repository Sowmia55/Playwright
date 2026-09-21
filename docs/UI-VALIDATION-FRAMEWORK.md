# UI Validation Framework — Architecture Reference

Prepared for standalone UI validation repository extraction from **my-cigna-automation-1**.

## Overview

When `npm run test:ui:sit` runs, Playwright follows a fixed bootstrap chain — command → config → environment → global setup → test discovery → worker execution → global teardown.

## 1. Command → Config → Root Factory

```json
"test:ui:sit": "cross-env TEST_ENV=sit playwright test --config=ui/configs/playwright.ui.config.ts --project=chromium"
```

`playwright.ui.config.ts` is intentionally thin — it delegates to the shared root factory:

```ts
export default createConfig({
  testDir: "../../ui/tests",
  testMatch: ["**/*.spec.ts"],
  globalSetup: require.resolve("../support/setup/global-setup.ts"),
  globalTeardown: require.resolve("../support/setup/global-teardown.ts"),
});
```

## 2. Execution Order

1. `npm run test:ui:sit` — CLI entry point
2. `ui/configs/playwright.ui.config.ts` — resolves which config to load
3. Load `.env` files by `TEST_ENV` — environment-specific variables (e.g. `TEST_ENV=sit`)
4. `playwright.factory.ts` → `createConfig()` — shared factory builds the final Playwright config
5. `globalSetup`: `ui/support/setup/global-setup.ts` — runs once before any test
6. Discover `ui/tests/**/*.spec.ts` — Playwright walks this glob
7. Run each test in worker — parallel worker processes execute discovered specs
8. `globalTeardown`: clear auth cache unless `KEEP_AUTH_STATE=true`

## 3. What createConfig() Sets

| Setting | Value / Behavior |
|---------|------------------|
| `baseURL` | `UI_BASE_URL` (from env) |
| `testIdAttribute` | `data-test-id` |
| `timeout` | 60s default |
| `trace` | `"on"` for local UI runs |
| `reporters` | line + HTML + custom JSON (+ Allure when enabled) |
| `projects` | chromium / firefox / webkit (or LambdaTest cloud) |
| `workers` | dynamic / CI-aware |
| `use` | `{ ignoreHTTPSErrors: true }` |

## 4. Environment Loading

Two places load environment configuration:

1. `playwright.ui.config.ts` — loads dotenv files such as `ui/configs/.env`, `.env.sit`, etc.
2. `global-setup.ts` — calls `ensureUiTestEnvLoaded()`, also loading API environment files and PBC aliases used during login.

Important UI environment variables:

- `UI_BASE_URL` / `AUTH0_REDIRECT_URI` — application origin
- Auth0 client IDs and Mailosaur/MFA configuration
- API hosts used by intercept maps, including `DIGITAL_GATEWAY_URL` and `CMS_ASSET_URL`
- `UI_DEMO_MODE` — form login for learning/demo runs

## 5. Spec Import Patterns

### Pattern A — Raw Playwright

```ts
import { test } from "@playwright/test";
import { login } from "../../support/domain/auth/auth0-login";
import { navigate } from "../../support/helpers/navigation";
```

### Pattern B — Domain-extended test (preferred)

```ts
import { test } from "../../support/fixtures/demo";
import { login } from "../../support/domain/auth/auth0-login";
import { navigate, DeepLinks } from "../../support/helpers/navigation";

test("...", async ({ page, demoLoginUtils }) => {
  await login(page, scenario.ssoId);
  await navigate(page, DeepLinks.ClaimsSummary);
  await demoLoginUtils.waitForSecureArea();
});
```

Fixture chain:

```
@playwright/test
  └─ @shared/services/testmu-setup      (LambdaTest cloud override)
      └─ ui/support/fixtures/<domain>/index.ts
          └─ ui/support/fixtures/<domain>/*.fixtures.ts
```

Convention: page interaction lives in utility **classes**, wired through fixtures — not in free functions taking `page`.

## 6. Login Flow (auth0-login.ts)

Authentication flow:

1. Check `ui/.auth/{ssoId}.json` for valid cached storage state (30 min TTL)
2. On cache hit — restore cookies/localStorage and navigate to application
3. On cache miss — perform Auth0 browser login (or demo form login when `UI_DEMO_MODE=true`)
4. MFA disabled through QE API by default (`disableMfa: true`)
5. Cookies injected to suppress popups (`mfAModalShown`, `inviteFamilyShown`, etc.)
6. Locale established via `setMemberLocale()`
7. Cached auth state persisted for reuse

**Ordering rule:** `login()` runs before `navigate()`. Navigation interception depends on an authenticated session.

## 7. Navigation + Interception

Central orchestrator: `ui/support/helpers/navigation.ts`

Constants: `ui/support/shared/constants/generic.constants.ts`

- `DeepLinks` — SPA paths
- `APIEndpoints` / `ContentJSON` — backend paths to capture
- `DeepLinkInterceptMap` — which APIs each deep link should trigger

### ApiResponseStore

In-memory map (Cypress-alias equivalent):

```ts
getLatestInterceptedResponse(APIEndpoints.CLAIMS_CONTENT);
clearInterceptedResponses(); // call in beforeEach
```

### Mocking via navigate()

```ts
await navigate(page, DeepLinks.Home, {
  mocks: new Map([[APIEndpoints.AUTHGUARDS, mockAuthGuardBody]]),
  excludeSubstrings: ["/v1/authguards"],
  skipInterceptCompletionWait: true,
});
```

### HTTP Cache / Intercept Bypass

Cached XHR responses can bypass `page.route()` handlers. Use CDP cache disable:

```ts
await cdpSession.send("Network.setCacheDisabled", { cacheDisabled: true });
```

Implemented in `ui/support/helpers/cache-bypass.ts`.

## 8. Multi-Tab / New Window Handling

```ts
const [popup] = await Promise.all([
  page.waitForEvent("popup", { timeout: 60_000 }),
  link.click(),
]);
```

See `ui/support/helpers/multi-tab.ts` for popup, new-page, and serial shared-context helpers.

## 9. Typical Test Lifecycle

```ts
test.beforeEach(async ({ page }) => {
  clearInterceptedResponses();
  await acknowledgeHomePopupsForPage(page);
});

test("Validate dental claims", async ({ page, dentalSummaryUtils }) => {
  await login(page, scenario.ssoId);
  await navigate(page, DeepLinks.ClaimsSummary);
  await dentalSummaryUtils.selectClaimType(...);
});
```

## 10. Key Architectural Decisions

| Area | Recommendation |
|------|----------------|
| Execution | Thin Playwright UI config + explicit global setup/teardown |
| Authentication | Keep `login()` as explicit helper; use storageState cache |
| Navigation | Centralize deep links and intercept maps; keep `navigate()` as orchestration point |
| Interception | `page.route()` + `ApiResponseStore` for later assertions |
| Mocking | Centralized `navigate()` mocks + ad-hoc `page.route()` |
| Fixtures | `test.extend()` injects domain utility classes |
| Tabs | `Promise.all` + `waitForEvent` patterns |
| Cache | Preserve CDP cache-disable wherever interception depends on fresh network traffic |
| Test data | Static SSO IDs in `ui/fixtures/`; Playwright wiring in `ui/support/fixtures/` |

## Important Caveats

- Reproduce only behaviors needed by your UI scope when extracting from the monorepo.
- Secrets belong in environment/secret management — not source control.
- Two fixture folders are intentional: `ui/fixtures/` = test data; `ui/support/fixtures/` = Playwright wiring.
