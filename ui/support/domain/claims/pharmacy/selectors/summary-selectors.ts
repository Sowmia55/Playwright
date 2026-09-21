import { Locator, Page } from "@playwright/test";

export class ClaimSummarySelectors {
  constructor(private readonly page: Page) {}

  claimTypeTab = (claimType: string): Locator =>
    this.page.getByRole("tab", { name: new RegExp(claimType, "i") });

  familyMemberOption = (firstName: string): Locator =>
    this.page.getByRole("option", { name: new RegExp(firstName, "i") });

  familyMemberDropdown = (): Locator =>
    this.page.getByTestId("label-family-member-dropdown");

  dateRangeOption = (label: string): Locator =>
    this.page.getByRole("radio", { name: new RegExp(label, "i") });

  rxCostSummaryBanner = (): Locator =>
    this.page.getByTestId("label-rx-cost-summary-banner");

  goToCostBreakdownLink = (): Locator =>
    this.page.getByRole("link", { name: /go to cost breakdown/i });
}
