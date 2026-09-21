import { Page } from "@playwright/test";
import { getAuth0AccessToken } from "../../../../api/support/shared/auth";
import { DEFAULT_AUTH0_PASSWORD } from "../../../../api/support/shared/auth/constants";

const ACCESS_TOKEN_COOKIE_NAMES = ["access_token", "accessToken", "jwt"] as const;

export async function pickJwtBearerFromCookies(page: Page): Promise<string | undefined> {
  const cookies = await page.context().cookies();
  for (const name of ACCESS_TOKEN_COOKIE_NAMES) {
    const match = cookies.find((cookie) => cookie.name === name);
    if (match?.value) {
      return match.value;
    }
  }
  return undefined;
}

export async function resolveAccessTokenForUiSession(
  page: Page,
  ssoId: string,
  password: string = DEFAULT_AUTH0_PASSWORD,
): Promise<string> {
  const fromCookies = await pickJwtBearerFromCookies(page);
  if (fromCookies) {
    return fromCookies;
  }
  return getAuth0AccessToken(ssoId, password);
}

export async function ensureAccessTokenCookie(
  page: Page,
  ssoId: string,
  password: string = DEFAULT_AUTH0_PASSWORD,
): Promise<void> {
  if (await pickJwtBearerFromCookies(page)) {
    return;
  }

  const token = await getAuth0AccessToken(ssoId, password);
  const baseURL = process.env.UI_BASE_URL;
  if (!baseURL) {
    return;
  }

  const url = new URL(baseURL);
  await page.context().addCookies([
    {
      name: "access_token",
      value: token,
      domain: url.hostname,
      path: "/",
      secure: url.protocol === "https:",
      sameSite: "Lax",
    },
  ]);
}
