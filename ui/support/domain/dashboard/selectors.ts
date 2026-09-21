import type { FrameLocator, Locator, Page } from "@playwright/test";

export const MY_CIGNA_IFRAME = "iframe:is(#mycigna-iframe, [title='myCigna'])";
export const MAIN_IFRAME = "main iframe";

/** Returns the `main iframe` FrameLocator. */
export function mainFrame(page: Page): FrameLocator {
  return page.locator(MAIN_IFRAME).contentFrame();
}

/** Returns the myCigna shell iframe FrameLocator. */
export function myCignaFrame(page: Page): FrameLocator {
  return page.locator(MY_CIGNA_IFRAME).contentFrame();
}

/** Returns the myCigna iframe host element Locator (for visibility / count checks). */
export function myCignaIframeHost(page: Page): Locator {
  return page.locator(MY_CIGNA_IFRAME);
}

/** Returns the `.cigna-modal-backdrop` overlay Locator (blocks dashboard interactions). */
export function cignaModalBackdrop(page: Page): Locator {
  return page.locator(".cigna-modal-backdrop");
}

/** Returns the `<html>` root element Locator (for scroll-to-bottom evaluations). */
export function htmlRoot(page: Page): Locator {
  return page.locator("html");
}

export function myCignaIframeBody(frame: FrameLocator): Locator {
  return frame.locator("body");
}

export function myCignaIframeBodyFirstChild(frame: FrameLocator): Locator {
  return frame.locator("body > *").first();
}
