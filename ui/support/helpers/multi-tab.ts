import { Browser, BrowserContext, Page } from "@playwright/test";

export const POPUP_WAIT_TIMEOUT_MS = 60_000;
export const NEW_TAB_WAIT_TIMEOUT_MS = 60_000;

/**
 * Waits for a popup opened by a click action.
 */
export async function waitForPopup(page: Page, clickAction: () => Promise<void>): Promise<Page> {
  const [popup] = await Promise.all([
    page.waitForEvent("popup", { timeout: POPUP_WAIT_TIMEOUT_MS }),
    clickAction(),
  ]);
  return popup;
}

/**
 * Waits for a new tab/page opened via target="_blank".
 */
export async function waitForNewPage(page: Page, clickAction: () => Promise<void>): Promise<Page> {
  const [newPage] = await Promise.all([
    page.context().waitForEvent("page", { timeout: NEW_TAB_WAIT_TIMEOUT_MS }),
    clickAction(),
  ]);
  return newPage;
}

/**
 * Serial shared context for specs that navigate once in beforeAll (Cypress parity).
 */
export async function createSharedListingSerialContext(
  browser: Browser,
  options: { baseURL?: string; viewport?: { width: number; height: number } } = {},
): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({
    baseURL: options.baseURL ?? process.env.UI_BASE_URL,
    viewport: options.viewport ?? { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,
  });

  return { context, page: await context.newPage() };
}
