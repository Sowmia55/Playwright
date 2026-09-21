import { Page } from "@playwright/test";

const POPUP_COOKIES = [
  { name: "mfAModalShown", value: "true" },
  { name: "inviteFamilyShown", value: "true" },
  { name: "privacyPrefsModalViewed", value: "N" },
] as const;

/**
 * Injects cookies to suppress known home-page modals and onboarding prompts.
 */
export async function acknowledgeHomePopupsForPage(
  page: Page,
  privacyPrefsModalViewed: "Y" | "N" = "N",
): Promise<void> {
  const baseURL = process.env.UI_BASE_URL;
  if (!baseURL) {
    return;
  }

  let url: URL;
  try {
    url = new URL(baseURL);
  } catch {
    return;
  }

  await page.context().addCookies(
    POPUP_COOKIES.map((cookie) => ({
      ...cookie,
      value: cookie.name === "privacyPrefsModalViewed" ? privacyPrefsModalViewed : cookie.value,
      domain: url.hostname,
      path: "/",
    })),
  );
}
