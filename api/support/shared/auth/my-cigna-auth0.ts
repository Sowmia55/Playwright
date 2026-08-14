import * as dotenv from "dotenv";
import * as path from "path";
import { chromium, request as playwrightRequest } from "@playwright/test";
import {
  AUTH0_TOKEN_CACHE_BUFFER_MS,
  DEFAULT_AUTH0_PASSWORD,
} from "./constants";
import { disableMfaViaQeDataGet } from "../utils/qe-disable-mfa";

const repoRoot = path.resolve(__dirname, "../../../../");
const testEnv = process.env.TEST_ENV ?? "sit";

interface CachedToken {
  accessToken: string;
  expiresAt: number;
}

const tokenCache = new Map<string, CachedToken>();

function loadAuthEnv(): void {
  const envFiles = [
    path.join(repoRoot, ".env"),
    path.join(repoRoot, "api/configs/.env"),
    path.join(repoRoot, `api/configs/.env.${testEnv}`),
    path.join(repoRoot, ".env.local"),
    path.join(repoRoot, "api/configs/.env.local"),
  ];

  for (const file of envFiles) {
    dotenv.config({ path: file, override: true });
  }
}

function getCacheKey(userName: string, password: string, scope: string): string {
  return `${userName}:${password}:${scope}`;
}

function getAuth0Config() {
  const auth0EnvUrl = process.env.AUTH0_ENV_URL;
  const clientId = process.env.AUTH0_CLIENT_ID;
  const redirectUri = process.env.AUTH0_REDIRECT_URI;
  const audience = process.env.AUTH0_AUDIENCE;
  const scope = process.env.AUTH0_SCOPE ?? "openid profile email";

  if (!auth0EnvUrl || !clientId || !redirectUri || !audience) {
    throw new Error(
      "Missing Auth0 env vars: AUTH0_ENV_URL, AUTH0_CLIENT_ID, AUTH0_REDIRECT_URI, AUTH0_AUDIENCE",
    );
  }

  return { auth0EnvUrl, clientId, redirectUri, audience, scope };
}

async function fetchTokenViaPasswordRealm(
  userName: string,
  password: string,
): Promise<{ access_token: string; expires_in: number }> {
  const { auth0EnvUrl, clientId, audience, scope } = getAuth0Config();
  const realm = process.env.AUTH0_PASSWORD_REALM;
  const clientSecret = process.env.AUTH0_PASSWORD_REALM_CLIENT_SECRET;

  if (!realm || !clientSecret) {
    throw new Error(
      "AUTH0_PASSWORD_REALM and AUTH0_PASSWORD_REALM_CLIENT_SECRET are required when IS_AUTH0_TOKEN_API=true",
    );
  }

  const apiContext = await playwrightRequest.newContext({ ignoreHTTPSErrors: true });
  try {
    const response = await apiContext.post(`${auth0EnvUrl}/oauth/token`, {
      form: {
        grant_type: "http://auth0.com/oauth/grant-type/password-realm",
        username: userName,
        password,
        audience,
        scope,
        client_id: clientId,
        client_secret: clientSecret,
        realm,
      },
    });

    if (!response.ok()) {
      const body = await response.text();
      throw new Error(`Auth0 password-realm token failed: ${response.status()} ${body}`);
    }

    return (await response.json()) as { access_token: string; expires_in: number };
  } finally {
    await apiContext.dispose();
  }
}

async function fetchTokenViaBrowserOAuth(
  userName: string,
  password: string,
): Promise<{ access_token: string; expires_in: number }> {
  const { auth0EnvUrl, clientId, redirectUri, audience, scope } = getAuth0Config();
  const apiContext = await playwrightRequest.newContext({ ignoreHTTPSErrors: true });

  try {
    await disableMfaViaQeDataGet(apiContext, userName);

    const authorizeUrl = new URL(`${auth0EnvUrl}/authorize`);
    authorizeUrl.searchParams.set("response_type", "code");
    authorizeUrl.searchParams.set("client_id", clientId);
    authorizeUrl.searchParams.set("redirect_uri", redirectUri);
    authorizeUrl.searchParams.set("scope", scope);
    authorizeUrl.searchParams.set("audience", audience);

    const browser = await chromium.launch({ headless: process.env.HEADLESS !== "false" });
    const context = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await context.newPage();

    try {
      await page.goto(authorizeUrl.toString(), { waitUntil: "domcontentloaded" });
      await page.fill('input[name="username"], input#username', userName);
      await page.click('button[type="submit"], button[name="action"]');
      await page.fill('input[name="password"], input#password', password);
      await page.click('button[type="submit"], button[name="action"]');

      await page.waitForURL(
        (url) => url.toString().startsWith(redirectUri),
        { timeout: 60_000 },
      );

      const redirectedUrl = new URL(page.url());
      const code = redirectedUrl.searchParams.get("code");
      if (!code) {
        throw new Error(`Auth0 redirect did not return authorization code: ${page.url()}`);
      }

      const tokenResponse = await apiContext.post(`${auth0EnvUrl}/oauth/token`, {
        form: {
          grant_type: "authorization_code",
          client_id: clientId,
          code,
          redirect_uri: redirectUri,
        },
      });

      if (!tokenResponse.ok()) {
        const body = await tokenResponse.text();
        throw new Error(`Auth0 code exchange failed: ${tokenResponse.status()} ${body}`);
      }

      return (await tokenResponse.json()) as { access_token: string; expires_in: number };
    } finally {
      await context.close();
      await browser.close();
    }
  } finally {
    await apiContext.dispose();
  }
}

/**
 * Returns a cached Auth0 access token for the given user.
 * Supports browser OAuth (default) and password-realm API via IS_AUTH0_TOKEN_API.
 */
export async function getAuth0AccessToken(
  userName: string,
  password: string = DEFAULT_AUTH0_PASSWORD,
): Promise<string> {
  loadAuthEnv();

  const { scope } = getAuth0Config();
  const cacheKey = getCacheKey(userName, password, scope);
  const cached = tokenCache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt - AUTH0_TOKEN_CACHE_BUFFER_MS) {
    return cached.accessToken;
  }

  const useTokenApi = process.env.IS_AUTH0_TOKEN_API === "true";
  const tokenResponse = useTokenApi
    ? await fetchTokenViaPasswordRealm(userName, password)
    : await fetchTokenViaBrowserOAuth(userName, password);

  tokenCache.set(cacheKey, {
    accessToken: tokenResponse.access_token,
    expiresAt: Date.now() + tokenResponse.expires_in * 1000,
  });

  return tokenResponse.access_token;
}

export function clearAuth0TokenCache(): void {
  tokenCache.clear();
}
