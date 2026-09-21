import { Page, request as playwrightRequest } from "@playwright/test";
import { getAuth0AccessToken } from "../../../../api/support/shared/auth";
import { DEFAULT_AUTH0_PASSWORD } from "../../../../api/support/shared/auth/constants";
import { disableMfaViaQeDataGet } from "../../../../api/support/shared/utils/qe-disable-mfa";
import { ensureUiTestEnvLoaded } from "../../setup/load-ui-env";
import { acknowledgeHomePopupsForPage } from "../../helpers/home-popups";
import { persistAuthCacheFromPage, restoreAuthCache } from "./auth-cache";
import {
  ensureAccessTokenCookie,
  pickJwtBearerFromCookies,
  resolveAccessTokenForUiSession,
} from "./auth-tokens";
import { EMBEDDED_SECURE_PATH, GUEST_LOGIN_PATH } from "./constants";
import { setMemberLocale } from "./member-locale";
import { Auth0LoginSelectors } from "./selectors";

ensureUiTestEnvLoaded();

export type LoginOptions = {
  /** Skip cached storageState and perform a fresh browser login. */
  forceLogin?: boolean;
  /** @deprecated Use forceLogin */
  forceRefresh?: boolean;
  skipSetLocale?: boolean;
  disableMfa?: boolean;
  mfaEmailForOtp?: string;
  privacyPrefsModalViewed?: "Y" | "N";
  demoUsername?: string;
  demoPassword?: string;
};

export {
  ensureAccessTokenCookie,
  pickJwtBearerFromCookies,
  resolveAccessTokenForUiSession,
};

function isDemoMode(): boolean {
  return process.env.UI_DEMO_MODE === "true";
}

async function injectPopupCookies(
  page: Page,
  privacyPrefsModalViewed: "Y" | "N",
): Promise<void> {
  await acknowledgeHomePopupsForPage(page, privacyPrefsModalViewed);
}

async function performDemoLogin(
  page: Page,
  username: string,
  password: string,
): Promise<void> {
  const baseURL = process.env.UI_BASE_URL;
  if (!baseURL) {
    throw new Error("UI_BASE_URL is required for demo login");
  }

  await page.goto(`${baseURL}/login`);
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: /login/i }).click();
  await page.waitForURL(/\/secure/);
}

async function fetchMailosaurOtp(mfaEmailForOtp: string): Promise<string> {
  const apiKey = process.env.MAILOSAUR_API_KEY?.trim();
  const serverId = process.env.MAILOSAUR_SERVER_ID?.trim();
  if (!apiKey || !serverId) {
    throw new Error("MAILOSAUR_API_KEY and MAILOSAUR_SERVER_ID are required for email MFA");
  }

  const apiContext = await playwrightRequest.newContext({ ignoreHTTPSErrors: true });
  const deadline = Date.now() + 60_000;

  try {
    while (Date.now() < deadline) {
      const response = await apiContext.get(
        `https://mailosaur.com/api/messages?serverId=${serverId}`,
        {
          params: { sentTo: mfaEmailForOtp },
          headers: { Authorization: `Basic ${Buffer.from(apiKey).toString("base64")}` },
        },
      );

      if (response.ok()) {
        const body = (await response.json()) as { items?: Array<{ id: string }> };
        const messageId = body.items?.[0]?.id;
        if (messageId) {
          const messageResponse = await apiContext.get(
            `https://mailosaur.com/api/messages/${messageId}`,
            {
              headers: { Authorization: `Basic ${Buffer.from(apiKey).toString("base64")}` },
            },
          );
          if (messageResponse.ok()) {
            const message = (await messageResponse.json()) as {
              text?: { body?: string };
              html?: { body?: string };
            };
            const content = message.text?.body ?? message.html?.body ?? "";
            const match = content.match(/\b(\d{6})\b/);
            if (match?.[1]) {
              return match[1];
            }
          }
        }
      }

      await new Promise((resolve) => setTimeout(resolve, 2_000));
    }
  } finally {
    await apiContext.dispose();
  }

  throw new Error(`Timed out waiting for Mailosaur OTP for ${mfaEmailForOtp}`);
}

async function handleEmailMfa(
  page: Page,
  selectors: Auth0LoginSelectors,
  mfaEmailForOtp?: string,
): Promise<void> {
  const skipVisible = await selectors.skipForNowButton.isVisible().catch(() => false);
  if (skipVisible) {
    await selectors.skipForNowButton.click();
    return;
  }

  if (!mfaEmailForOtp) {
    throw new Error("mfaEmailForOtp is required when disableMfa is false");
  }

  const otp = await fetchMailosaurOtp(mfaEmailForOtp);
  await selectors.mfaCodeInput.fill(otp);
  await selectors.continueButton.click();
}

async function performAuth0Login(
  page: Page,
  ssoId: string,
  password: string,
  options: Pick<LoginOptions, "disableMfa" | "mfaEmailForOtp">,
): Promise<void> {
  const baseURL = process.env.UI_BASE_URL;
  const auth0EnvUrl = process.env.AUTH0_ENV_URL;
  const clientId = process.env.AUTH0_CLIENT_ID;
  const redirectUri = process.env.AUTH0_REDIRECT_URI ?? baseURL;
  const audience = process.env.AUTH0_AUDIENCE;

  if (!baseURL) {
    throw new Error("UI_BASE_URL is required for Auth0 login");
  }

  const selectors = new Auth0LoginSelectors(page);

  if (auth0EnvUrl && clientId && redirectUri) {
    await page.goto(`${baseURL}${GUEST_LOGIN_PATH}`);

    const onGuestPage = await selectors.usernameInput.isVisible({ timeout: 5_000 }).catch(() => false);
    if (onGuestPage) {
      await selectors.usernameInput.fill(ssoId);
      await selectors.continueButton.click();
      await selectors.passwordInput.fill(password);
      await selectors.continueButton.click();

      if (options.disableMfa === false) {
        await handleEmailMfa(page, selectors, options.mfaEmailForOtp);
      } else {
        await selectors.skipForNowButton.click({ timeout: 5_000 }).catch(() => undefined);
      }

      await page.waitForURL(
        (url) =>
          url.pathname.includes(EMBEDDED_SECURE_PATH) ||
          url.pathname.startsWith("/web/secure") ||
          !url.hostname.includes("auth0"),
        { timeout: 60_000 },
      );
      return;
    }
  }

  if (!auth0EnvUrl || !clientId || !redirectUri) {
    throw new Error(
      "Missing Auth0 env vars for UI login: AUTH0_ENV_URL, AUTH0_CLIENT_ID, AUTH0_REDIRECT_URI/UI_BASE_URL",
    );
  }

  const authUrl = new URL(`${auth0EnvUrl}/authorize`);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("scope", process.env.AUTH0_SCOPE ?? "openid profile email offline_access");
  if (audience) {
    authUrl.searchParams.set("audience", audience);
  }

  await page.goto(authUrl.toString());
  await selectors.usernameInput.fill(ssoId);
  await selectors.passwordInput.fill(password);
  await selectors.continueButton.click();

  if (options.disableMfa === false) {
    await handleEmailMfa(page, selectors, options.mfaEmailForOtp);
  } else {
    await selectors.skipForNowButton.click({ timeout: 5_000 }).catch(() => undefined);
  }

  await page.waitForURL(
    (url) =>
      url.pathname.includes(EMBEDDED_SECURE_PATH) ||
      url.pathname.startsWith("/web/secure") ||
      !url.hostname.includes("auth0"),
    { timeout: 60_000 },
  );
}

/**
 * Explicit login helper — not a Playwright fixture.
 *
 * 1. Try cached storage state (`ui/.auth/{ssoId}.json`, 30 min TTL)
 * 2. On miss → QE MFA disable → guest Auth0 login (or demo form login)
 * 3. ensureAccessTokenCookie → setMemberLocale → popup cookies → persist cache
 */
export async function login(
  page: Page,
  ssoId: string,
  password: string = DEFAULT_AUTH0_PASSWORD,
  options: LoginOptions = {},
): Promise<void> {
  const {
    disableMfa = true,
    forceLogin = options.forceRefresh ?? false,
    skipSetLocale = false,
    mfaEmailForOtp,
    privacyPrefsModalViewed = "N",
    demoUsername,
    demoPassword,
  } = options;

  if (!forceLogin && (await restoreAuthCache(page, ssoId))) {
    await injectPopupCookies(page, privacyPrefsModalViewed);
    return;
  }

  if (disableMfa && !isDemoMode()) {
    const apiContext = await playwrightRequest.newContext({ ignoreHTTPSErrors: true });
    try {
      await disableMfaViaQeDataGet(apiContext, ssoId);
    } finally {
      await apiContext.dispose();
    }
  }

  if (isDemoMode()) {
    await performDemoLogin(page, demoUsername ?? ssoId, demoPassword ?? password);
  } else {
    await performAuth0Login(page, ssoId, password, { disableMfa, mfaEmailForOtp });
  }

  await ensureAccessTokenCookie(page, ssoId, password);

  if (!skipSetLocale) {
    await setMemberLocale(page, ssoId);
  }

  await injectPopupCookies(page, privacyPrefsModalViewed);
  await persistAuthCacheFromPage(page, ssoId);
}

// Re-export for advanced flows that need programmatic tokens without a full login.
export { getAuth0AccessToken };
