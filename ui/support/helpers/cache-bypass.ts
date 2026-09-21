import { Page } from "@playwright/test";

/**
 * Cached XHR responses can bypass page.route() handlers.
 * Disable HTTP cache via CDP for deterministic interception.
 */
export async function withCacheDisabled(page: Page, action: () => Promise<void>): Promise<void> {
  const cdpSession = await page.context().newCDPSession(page);
  await cdpSession.send("Network.setCacheDisabled", { cacheDisabled: true });
  try {
    await action();
  } finally {
    await cdpSession.send("Network.setCacheDisabled", { cacheDisabled: false });
    await cdpSession.detach();
  }
}
