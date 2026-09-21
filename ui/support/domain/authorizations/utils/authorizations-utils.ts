import { expect, Page } from "@playwright/test";
import {
  resetOuterPageScroll,
  scrollOuterPageBy,
} from "../../../helpers/page-scroll";
import { waitForMyCignaFrameLoaded } from "../../dashboard/utils/locus-calocus";
import { AuthorizationsSelectors } from "../selectors/authorizations-selectors";

export class AuthorizationsUtils {
  public selectors: AuthorizationsSelectors;

  constructor(private readonly page: Page) {
    this.selectors = new AuthorizationsSelectors(page);
  }

  async scrollMarketplaceBody(pixels: number): Promise<void> {
    await this.selectors.marketplaceScrollContainer().evaluate((element, amount) => {
      element.scrollTop += amount;
    }, pixels);
  }

  async scrollOuterPageBy(pixels: number): Promise<void> {
    await scrollOuterPageBy(this.page, pixels);
  }

  async resetOuterPageScroll(): Promise<void> {
    await resetOuterPageScroll(this.page);
  }

  async expectSearchBarNotSticky(): Promise<void> {
    await expect(
      this.selectors.searchStickyContainer(),
      "Search bar container should be visible before sticky validation",
    ).toBeVisible();
    await expect(
      this.selectors.searchStickyContainer(),
      "Search bar should not be sticky",
    ).not.toHaveClass(/is-sticky/);
  }

  async ensureAuthorizationsPageReady(): Promise<void> {
    await waitForMyCignaFrameLoaded(this.page, 60_000).catch(() => undefined);
    await expect(this.selectors.authHeaderLabel()).toBeVisible({
      timeout: 60_000,
    });
  }
}
