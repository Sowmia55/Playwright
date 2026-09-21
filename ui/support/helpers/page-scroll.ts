import { Page } from "@playwright/test";

/** Scroll the outer browser window vertically by the given pixel amount. */
export async function scrollOuterPageBy(page: Page, pixels: number): Promise<void> {
  await page.evaluate((amount) => window.scrollBy(0, amount), pixels);
}

/** Reset the outer browser window scroll position to the top. */
export async function resetOuterPageScroll(page: Page): Promise<void> {
  await page.evaluate(() => window.scrollTo(0, 0));
}
