/**
 * Rx Cost Summary / Prescription Costs and Savings page selectors.
 * Used on the cost breakdown detail page after clicking "Go to cost breakdown".
 * Uses only data-test-id selectors for maximum reliability and maintainability.
 */

import { Locator, Page } from "@playwright/test";
import { myCignaFrame } from "../../../dashboard/utils/locus-calocus";

export class RxCostSummarySelectors {
  constructor(private page: Page) {}

  /** Price-a-Medication MFE renders inside the myCigna shell iframe after navigat */
  private pamRoot = () => myCignaFrame(this.page);

  // --- Page-Level headers
  pageTitle = (): Locator =>
    this.page.getByTestId("label-page-heading");

  pageSubtitle = (): Locator =>
    this.page.getByTestId("label-page-subtext");

  backButton = (): Locator =>
    this.page.locator("leaf-breadcrumbs-back-link");

  goToCostBreakdownLink = (): Locator =>
    this.page.getByRole("link", { name: /go to cost breakdown/i });

  // --- Widget / Donut chart ---
  chartWidget = (): Locator =>
    this.page.getByTestId("label-chart-container");

  chartYear = (): Locator =>
    this.page.getByTestId("label-cost-chart-year");

  chartFullPrice = (): Locator =>
    this.page.getByTestId("label-full-price-amount");

  chartLegend = (): Locator =>
    this.page.getByTestId("label-chart-legend-segment").locator("..");

  chartLegendTitle = (): Locator =>
    this.page.getByTestId("label-chart-legend");

  chartLegendItems = (): Locator =>
    this.page.getByTestId("label-chart-legend-segment").locator("li");

  priceAMedicationLandingPageHeading = (): Locator =>
    this.pamRoot().getByTestId("header-find-costs");
}
