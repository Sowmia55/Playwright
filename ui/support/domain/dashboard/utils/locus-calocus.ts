import { expect, Locator, Page } from "@playwright/test";
import * as locusSelectors from "../selectors";
import { myCignaFrame, myCignaIframeHost } from "../selectors";

export { myCignaFrame } from "../selectors";

/**
 * Returns the Angular Loading spinner Locator inside the myCigna shell iframe.
 * The spinner is an ARIA alert with text "Loading" rendered while MFE data is fetched.
 */
export function myCignaFrameLoadingSpinner(page: Page) {
  return myCignaFrame(page)
    .getByRole("alert")
    .filter({ hasText: "Loading" })
    .first();
}

/**
 * Waits for the myCigna shell iframe to finish loading its Angular content.
 *
 * Strategy:
 * 1. Wait up to 3 s for the spinner to appear (so we don't miss it when Angular renders it
 *    slightly after the call site).
 * 2. Once the spinner is seen (or if it appeared and vanished before step 1 caught it),
 *    wait for it to disappear.
 *
 * If the spinner never appears within the grace window the page likely loaded instantly
 * and we proceed immediately.
 */
export async function waitForMyCignaFrameLoaded(
  page: Page,
  timeout = 30_000,
): Promise<void> {
  const spinner = myCignaFrameLoadingSpinner(page);
  try {
    // Wait up to 3 s for the spinner to appear (it may not have rendered yet)
    await spinner.waitFor({ state: "visible", timeout: 3_000 });
  } catch {
    return;
  }
  // Spinner is now visible; wait for it to disappear before continuing
  await spinner.waitFor({ state: "hidden", timeout });
}

/**
 * Playwright analogue of Cypress's
 * `cy.getIframeBody('iframe[title="myCigna"]')`:
 *
 * 1. Waits for the myCigna iframe host element to be attached + visible.
 * 2. Waits for the iframe's `<body>` to be visible.
 * 3. Waits for the body to have at least one child element rendered, so the
 *    embedded Angular app has actually bootstrapped (mirrors Cypress's
 *    `.should('not.be.empty')`).
 *
 * Returns the iframe `<body>` `Locator`. Chain `.getByTestId(...)`,
 * `.locator(...)`, `.getByRole(...)` etc. on it the same way Cypress callers
 * use `cy.wrap($body).within(() => { ... })`.
 */
export async function getMyCignaIframeBody(
  page: Page,
  options: { timeout?: number } = {},
): Promise<Locator> {
  const timeout = options.timeout ?? 30_000;

  // Wait for the document to finish loading after any in-flight navigation.
  // `toHaveURL` matches as soon as the URL string changes (pushState OR full
  // reload), but in the full-reload case the new document may still be
  // parsing - and the `<iframe>` shell is only injected once the new HTML is
  // committed. Without this wait we'd poll for an iframe that hasn't been
  // attached yet. Standard codebase pattern (see `change-password.utils.ts`,
  // `primarynavigation.spec.ts`).
  await page.waitForLoadState("load", { timeout });

  const iframeHost = myCignaIframeHost(page);
  await expect(iframeHost, "myCigna iframe attached").toBeVisible({ timeout });

  const body = locusSelectors.myCignaIframeBody(myCignaFrame(page));
  await expect(body, "myCigna iframe body visible").toBeVisible({ timeout });
  await expect(
    locusSelectors.myCignaIframeBodyFirstChild(myCignaFrame(page)),
    "myCigna iframe body not empty",
  ).toBeAttached({ timeout });

  return body;
}
