# UI Validation Framework

Standalone UI validation layer extracted from the **my-cigna-automation** architecture. Specs stay thin; the framework handles config, auth, navigation, interception, and domain utilities.

## Quick start

```powershell
# Windows PowerShell
$env:PLAYWRIGHT_BROWSERS_PATH = $null; npm run test:ui:sit -- ui/tests/demo/login-framework.spec.ts --reporter=line
```

Demo mode (`UI_DEMO_MODE=true` in `ui/configs/.env.sit`) runs against [the-internet.herokuapp.com](https://the-internet.herokuapp.com) — no VPN or Auth0 required.

## Execution chain

```
npm run test:ui:sit
      │
      ▼
ui/configs/playwright.ui.config.ts
      │
      ├── load TEST_ENV / .env files (ui + api)
      │
      ▼
playwright.factory.ts → createConfig()
      │
      ▼
globalSetup → ui/support/setup/global-setup.ts
      │
      ▼
discover ui/tests/**/*.spec.ts
      │
      ▼
Playwright worker
      │
      ├── beforeEach: clear intercepts + popups
      ├── login(): cache hit OR Auth0/demo login
      ├── navigate(): route/intercept + optional mocks + goto
      └── domain utils: UI + ApiResponseStore assertions
      │
      ▼
globalTeardown → clear ui/.auth/ unless KEEP_AUTH_STATE=true
```

## Folder layout

```
ui/
├─ configs/                 playwright.ui.config.ts + .env.*
├─ tests/                   *.spec.ts (thin orchestration)
├─ fixtures/                test data registries (SSO IDs, scenarios)
└─ support/
   ├─ domain/               selectors, utils, models per feature
   ├─ fixtures/             test.extend wiring (utility injection)
   ├─ helpers/              navigation, api-response-store, multi-tab
   ├─ shared/constants/     DeepLinks, APIEndpoints, DeepLinkInterceptMap
   └─ setup/                global-setup, load-ui-env, global-teardown
shared/                     tags, testmu-setup, reporters (@shared/...)
```

## Five layers (mental model)

| Layer | Responsibility |
|-------|----------------|
| **CONFIG** | Thin UI config → `createConfig()` factory |
| **AUTH** | `login()` — cached storage state or Auth0/demo login |
| **NAVIGATION** | `navigate()` — intercepts, mocks, CDP cache bypass |
| **DOMAIN** | Utils classes injected via `test.extend()` fixtures |
| **ASSERTIONS** | Playwright expects + `ApiResponseStore` JSON checks |

## Spec patterns

**Pattern A — raw Playwright**

```ts
import { test } from "@playwright/test";
import { login } from "../../support/domain/auth/auth0-login";
import { navigate } from "../../support/helpers/navigation";
```

**Pattern B — domain fixtures (preferred)**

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

## Key modules

| Module | Path | Role |
|--------|------|------|
| Login | `ui/support/domain/auth/auth0-login.ts` | Auth cache, MFA disable, Auth0/demo login |
| Navigate | `ui/support/helpers/navigation.ts` | Deep link + intercept map + mocks |
| ApiResponseStore | `ui/support/helpers/api-response-store.ts` | Cypress-alias equivalent for API JSON |
| Cache bypass | `ui/support/helpers/cache-bypass.ts` | CDP `Network.setCacheDisabled` |
| Multi-tab | `ui/support/helpers/multi-tab.ts` | Popup / new-page / serial context helpers |
| Constants | `ui/support/shared/constants/generic.constants.ts` | DeepLinks, endpoints, intercept map |

## Environment variables

| Variable | Purpose |
|----------|---------|
| `UI_BASE_URL` | Application origin |
| `UI_DEMO_MODE` | `true` = form login (learning repo default) |
| `AUTH0_*` | Full Auth0 login when pointing at MyCigna |
| `KEEP_AUTH_STATE` | Skip clearing `ui/.auth/` on teardown |
| `DIGITAL_GATEWAY_URL` | API host for intercept maps |

Copy secrets into `ui/configs/.env.local` (gitignored).

## Switching to MyCigna

1. Set `UI_DEMO_MODE=false` and `UI_BASE_URL` to the SIT origin.
2. Fill Auth0 variables in `ui/configs/.env.local`.
3. Register deep links and intercept endpoints in `generic.constants.ts`.
4. Add domain utils + fixtures under `ui/support/domain/` and `ui/support/fixtures/`.

## Scripts

| Script | Description |
|--------|-------------|
| `npm run test:ui:sit` | Run UI specs (chromium) |
| `npm run test:smoke` | Demo framework smoke spec |
| `npm run test:dry-run:ui` | List UI tests without running |

See also: [docs/UI-VALIDATION-FRAMEWORK.md](../docs/UI-VALIDATION-FRAMEWORK.md) for the full architecture reference.
