import { Page, request as playwrightRequest } from "@playwright/test";
import { resolveAccessTokenForUiSession } from "./auth-tokens";

const DEFAULT_LOCALE = "en-US";

/**
 * Cypress cy.setLocale() parity — GET/POST locale via digital gateway with Bearer JWT.
 */
export async function setMemberLocale(page: Page, ssoId: string): Promise<void> {
  if (process.env.UI_DEMO_MODE === "true") {
    return;
  }

  const gatewayUrl = process.env.DIGITAL_GATEWAY_URL?.trim();
  if (!gatewayUrl) {
    return;
  }

  const accessToken = await resolveAccessTokenForUiSession(page, ssoId);
  const apiContext = await playwrightRequest.newContext({ ignoreHTTPSErrors: true });

  try {
    const headers = {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
      "Content-Type": "application/json",
    };

    await apiContext.get(`${gatewayUrl}/v2/member/locale`, { headers });
    await apiContext.post(`${gatewayUrl}/v2/member/locale`, {
      headers,
      data: { locale: DEFAULT_LOCALE },
    });
  } finally {
    await apiContext.dispose();
  }
}
