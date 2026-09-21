import { Locator, Page } from "@playwright/test";
import { myCignaFrame } from "../../dashboard/selectors";

export class AuthorizationsSelectors {
  constructor(private readonly page: Page) {}

  marketplaceScrollContainer(): Locator {
    return myCignaFrame(this.page).locator(".marketplace-scroll-container");
  }

  searchStickyContainer(): Locator {
    return myCignaFrame(this.page).locator(".search-sticky-container");
  }

  authHeaderLabel(): Locator {
    return myCignaFrame(this.page).getByRole("heading", { name: /authorizations/i });
  }
}
