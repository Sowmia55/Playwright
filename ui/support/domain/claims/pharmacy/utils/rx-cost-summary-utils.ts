/**
 * Rx Cost Summary / Prescription Costs and Savings page interaction utils.
 * Handles page navigation, assertions, and API interception for the cost breakdown detail page.
 */

import { Page, expect, Locator } from "@playwright/test";
import dayjs from "dayjs";
import { RxCostSummarySelectors } from "../selectors/rx-cost-summary-selectors";
import { RxCostSummaryResponse } from "../models/rx-cost-summary-models";
import { getAmountWithCurrencyFormat } from "../../shared/utils/shared-utils";
import { ApiResponseStore } from "../../../../helpers/api-response-store";
import {
  APIEndPoints,
  ContentJSON,
} from "../../../../shared/constants/generic.constants";
import {
  ClaimsDateFilter,
  ContentsApi,
} from "@shared/domain/claims/claim-constants";
import { DateFormat } from "@shared/domain/generic.constants";
import {
  mergeCmsContentFromIntercepts,
  resolveCmsText,
  innerTextForCmsString,
} from "../../../../helpers/cms-content";
import { waitForMyCignaFrameLoaded } from "../../../dashboard/utils/locus-calocus";

const ALL_CMS_JSONS = [
  ContentJSON.CLAIMS,
  ContentJSON.GLOBAL,
  ContentJSON.LOGIN,
  ContentJSON.LOGO,
];

export class RxCostSummaryUtils {
  public selectors: RxCostSummarySelectors;
  private costSummaryResponse: RxCostSummaryResponse | undefined;

  constructor(private readonly page: Page) {
    this.selectors = new RxCostSummarySelectors(page);
  }

  private getCmsContent(): Record<string, unknown> {
    return mergeCmsContentFromIntercepts(ALL_CMS_JSONS);
  }

  private resolveRequiredCmsText(key: ContentsApi): string {
    const text = resolveCmsText(key, this.getCmsContent());
    expect(
      text?.trim(),
      `CMS text for key "${key}" should be non-empty`,
    ).toBeTruthy();
    return text;
  }

  private async expectLocatorCmsText(
    locator: Locator,
    key: ContentsApi,
  ): Promise<void> {
    const expected = await innerTextForCmsString(
      this.page,
      this.resolveRequiredCmsText(key),
    );
    await expect(locator).toHaveText(expected);
  }

  private async expectLocatorContainsCmsText(
    locator: Locator,
    key: ContentsApi,
  ): Promise<void> {
    const expected = await innerTextForCmsString(
      this.page,
      this.resolveRequiredCmsText(key),
    );
    await expect(locator).toContainText(expected);
  }

  /**
   * Click the "Go to cost breakdown" link and intercept the cost summary API response.
   * Sets up `page.waitForResponse` before the click to reliably capture the response,
   * then waits for the cost breakdown page URL.
   */
  async clickGoToCostBreakdownLink(): Promise<void> {
    const link = this.selectors.goToCostBreakdownLink();
    await expect(link).toBeVisible({ timeout: 10_000 });
    await link.scrollIntoViewIfNeeded();

    const costSummaryResponsePromise = this.page.waitForResponse(
      (response) =>
        response.url().includes(APIEndPoints.RX_COST_SUMMARY) &&
        response.status() === 200 &&
        response.request().method() !== "OPTIONS",
      { timeout: 60_000 },
    );

    await link.click();

    const response = await costSummaryResponsePromise;
    this.costSummaryResponse = (await response.json()) as RxCostSummaryResponse;

    ApiResponseStore.set(`RxCostSummary_${dayjs().valueOf()}`, {
      endpoint: APIEndPoints.RX_COST_SUMMARY,
      status: response.status(),
      body: this.costSummaryResponse,
      headers: response.headers(),
      timestamp: dayjs().toISOString(),
      responseUrl: response.url(),
    });

    await this.page.waitForURL(/rx-cost-summary/, { timeout: 60_000 });
  }

  /** Get the cached cost summary API response. */
  getCostSummaryResponse(): RxCostSummaryResponse | undefined {
    return this.costSummaryResponse;
  }

  /**
   * Validate the page title and subtitle based on API response and date range.
   */
  async validatePageTitleAndSubtitle(
    apiResponse: RxCostSummaryResponse,
    dateRange: ClaimsDateFilter,
  ): Promise<void> {
    const isPriorYear = dateRange !== ClaimsDateFilter.YearToDate;
    await this.validatePageTitle(apiResponse);
    await this.validatePageSubtitle(isPriorYear);
  }

  /**
   * Validate the page title matches the CMS template with patient name and year.
   */
  async validatePageTitle(apiResponse: RxCostSummaryResponse): Promise<void> {
    const firstName = apiResponse.patient.firstName;
    const year = dayjs(apiResponse.coverages[0].aggregationBeginDate).year();
    const template = this.resolveRequiredCmsText(ContentsApi.RxCostSummaryPageTitle);
    const expectedTitle = template
      .replace("{{firstName}}", firstName)
      .replace("{{year}}", `${year}`);
    await expect(this.selectors.pageTitle()).toHaveText(expectedTitle);
  }

  /**
   * Validate the page subtitle based on date range (YTD vs Prior).
   */
  async validatePageSubtitle(isPriorYear: boolean): Promise<void> {
    const contentKey = isPriorYear
      ? ContentsApi.RxCostSummarySubTextPriorYear
      : ContentsApi.RxCostSummarySubTextCurrentYear;
    await this.expectLocatorCmsText(this.selectors.pageSubtitle(), contentKey);
  }

  /**
   * Validate and click the back button, then wait for return to claims summary.
   */
  async validateAndClickBackButtonAndNavigate(): Promise<void> {
    await expect(this.selectors.backButton()).toBeVisible();
    await this.selectors.backButton().click();
    await this.page.waitForURL(/claims\/summary/, { timeout: 15_000 });
  }

  /**
   * Validate the "Your total savings" card shows the correct label and amount from API.
   */
  async validateTotalSavingsAmount(apiResponse: RxCostSummaryResponse): Promise<void> {
    const expectedAmount = getAmountWithCurrencyFormat(
      apiResponse.aggregation.discountsAndRebatesAmount,
    );
    await expect(this.selectors.totalSavingsAmount()).toHaveText(expectedAmount);
  }

  /**
   * Validate the complete "Your total savings from [date] - [date]" date range label.
   */
  async validateTotalSavingsDateRange(apiResponse: RxCostSummaryResponse): Promise<void> {
    const coverage = apiResponse.coverages[0];
    if (!coverage) {
      return;
    }
    const beginDate = dayjs(coverage.aggregationBeginDate).format(DateFormat.uiFormat);
    const endDate = dayjs(coverage.aggregationEndDate).format(DateFormat.uiFormat);
    const template = this.resolveRequiredCmsText(
      ContentsApi.RxCostSummaryTotalSavingsLabel,
    );
    const expectedLabel = template
      .replace("{{startDate}}", beginDate)
      .replace("{{endDate}}", endDate);
    await expect(this.selectors.totalSavingsDateRange()).toHaveText(expectedLabel);
  }

  /**
   * Click the info icon next to "Your total savings" and validate tooltip appears.
   */
  async clickAndValidateSavingsInfoIcon(): Promise<void> {
    await this.selectors.savingsInfoIcon().click();
    await expect(this.selectors.savingsInfoTooltip()).toBeVisible({ timeout: 5000 });
  }

  /**
   * Validate cost breakdown section shows correct rows with amounts and descriptions.
   */
  async validateCostBreakdown(apiResponse: RxCostSummaryResponse): Promise<void> {
    const agg = apiResponse.aggregation;

    const fullPriceDisplay = getAmountWithCurrencyFormat(agg.totalCostAmount);
    await expect(this.selectors.fullPriceAmount()).toHaveText(fullPriceDisplay);
    await this.expectLocatorContainsCmsText(
      this.selectors.fullPriceLabel(),
      ContentsApi.RxCostSummaryFullPriceLabel,
    );
    await this.expectLocatorCmsText(
      this.selectors.fullPriceDescription(),
      ContentsApi.RxCostSummaryFullPriceDescription,
    );

    const planSavingsDisplay = getAmountWithCurrencyFormat(agg.negotiatedDiscountAmount);
    await expect(this.selectors.planSavingsAmount()).toHaveText(planSavingsDisplay);
    await this.expectLocatorContainsCmsText(
      this.selectors.planSavingsLabel(),
      ContentsApi.RxCostSummaryPlanSavingsLabel,
    );
    await this.expectLocatorCmsText(
      this.selectors.planSavingsDescription(),
      ContentsApi.RxCostSummaryPlanSavingsDescription,
    );

    const planPaidDisplay = getAmountWithCurrencyFormat(agg.planPaidAmount);
    await expect(this.selectors.planPaidAmount()).toHaveText(planPaidDisplay);
    await this.expectLocatorContainsCmsText(
      this.selectors.planPaidLabel(),
      ContentsApi.RxCostSummaryPlanPaidLabel,
    );
    await this.expectLocatorCmsText(
      this.selectors.planPaidDescription(),
      ContentsApi.RxCostSummaryPlanPaidDescription,
    );

    const planDiscountsDisplay = getAmountWithCurrencyFormat(agg.discountsAndRebatesAmount);
    await expect(this.selectors.planDiscountsAmount()).toHaveText(planDiscountsDisplay);
    await this.expectLocatorContainsCmsText(
      this.selectors.planDiscountsLabel(),
      ContentsApi.RxCostSummaryPlanDiscountsLabel,
    );
    await this.expectLocatorCmsText(
      this.selectors.planDiscountsDescription(),
      ContentsApi.RxCostSummaryPlanDiscountsDescription,
    );

    if (agg.hraPaidAmount !== undefined && agg.hraPaidAmount > 0) {
      const hraPaidDisplay = getAmountWithCurrencyFormat(agg.hraPaidAmount);
      await expect(this.selectors.hraPaidAmount()).toHaveText(hraPaidDisplay);
      await this.expectLocatorContainsCmsText(
        this.selectors.hraPaidLabel(),
        ContentsApi.RxCostSummaryHraLabel,
      );
      await this.expectLocatorCmsText(
        this.selectors.hraPaidDescription(),
        ContentsApi.RxCostSummaryHraDescription,
      );
    } else {
      await expect(this.selectors.hraPaidLabel()).not.toBeVisible();
      await expect(this.selectors.hraPaidDescription()).not.toBeVisible();
    }

    const youPaidDisplay = getAmountWithCurrencyFormat(agg.memberLiabilityAmount);
    await expect(this.selectors.youPaidAmount()).toHaveText(youPaidDisplay);
    await this.expectLocatorCmsText(
      this.selectors.youPaidLabel(),
      ContentsApi.RxCostSummaryYouPaidLabel,
    );
  }

  /**
   * Validate the "You paid" footnote message is visible and matches CMS content.
   */
  async validateYouPaidFootnote(): Promise<void> {
    await expect(this.selectors.youPaidFootnote()).toBeVisible();
    await this.expectLocatorCmsText(
      this.selectors.youPaidFootnote(),
      ContentsApi.RxCostSummaryCopayAssistanceFootnote,
    );
  }

  /**
   * Validate the additional cost alert when applicable.
   */
  async validateAdditionalCostAlert(apiResponse: RxCostSummaryResponse): Promise<void> {
    const { additionalCostAmount } = apiResponse.aggregation;

    if (additionalCostAmount && additionalCostAmount > 0) {
      const amountDisplay = getAmountWithCurrencyFormat(additionalCostAmount);
      const template = this.resolveRequiredCmsText(
        ContentsApi.RxCostSummaryAdditionalCostAlertTitle,
      );
      const expectedTitle = template.replace("{{amount}}", amountDisplay);
      await expect(this.selectors.additionalCostAlert()).toBeVisible();
      await expect(this.selectors.additionalCostTitle()).toHaveText(expectedTitle);
    } else {
      await expect(this.selectors.additionalCostAlert()).not.toBeAttached();
    }
  }

  async validateAndClickPriceAMedicationLink(): Promise<void> {
    await expect(this.selectors.priceAMedicationLink()).toBeVisible();
    await this.selectors.priceAMedicationLink().click();
    await this.page.waitForURL(/price-a-medication/, { timeout: 15_000 });
    await waitForMyCignaFrameLoaded(this.page, 30_000);

    await expect(this.selectors.priceAMedicationLandingPage()).toBeVisible({
      timeout: 15_000,
    });
    await expect(this.selectors.priceAMedicationLandingPageHeading()).toBeVisible();
  }

  /**
   * Build dynamic legend items based on API response values.
   * Only includes items where the corresponding percent value is > 0.
   */
  private buildDynamicLegendItems(apiResponse: RxCostSummaryResponse): string[] {
    const agg = apiResponse.aggregation;
    const legendItems: string[] = [];

    if (agg.negotiatedDiscountPercent > 0) {
      legendItems.push(
        this.resolveRequiredCmsText(ContentsApi.RxCostSummaryChartPlanSavings),
      );
    }

    if (agg.planPaidPercent > 0) {
      legendItems.push(
        this.resolveRequiredCmsText(ContentsApi.RxCostSummaryChartPlanPaid),
      );
    }

    if (agg.discountsAndRebatesPercent > 0) {
      legendItems.push(
        this.resolveRequiredCmsText(ContentsApi.RxCostSummaryChartPlanDiscounts),
      );
    }

    if (agg.hraPaidPercent !== undefined && agg.hraPaidPercent > 0) {
      legendItems.push(
        this.resolveRequiredCmsText(ContentsApi.RxCostSummaryChartHra),
      );
    }

    if (agg.memberLiabilityPercent > 0) {
      legendItems.push(
        this.resolveRequiredCmsText(ContentsApi.RxCostSummaryChartYouPaid),
      );
    }

    return legendItems;
  }

  /**
   * Validate the donut chart widget with all text labels, year, full price, and legend items.
   */
  async validateChartWidget(apiResponse: RxCostSummaryResponse): Promise<void> {
    await expect(this.selectors.chartWidget()).toBeVisible();

    const year = dayjs(apiResponse.coverages[0].aggregationBeginDate).year();
    await expect(this.selectors.chartYear()).toHaveText(year.toString());

    const fullPrice = getAmountWithCurrencyFormat(apiResponse.aggregation.totalCostAmount);
    const fullPriceTemplate = this.resolveRequiredCmsText(
      ContentsApi.RxCostSummaryChartFullPrice,
    );
    await expect(this.selectors.chartFullPrice()).toHaveText(
      fullPriceTemplate.replace("{{amount}}", fullPrice),
    );

    await expect(this.selectors.chartLegend()).toBeVisible();
    await this.expectLocatorCmsText(
      this.selectors.chartLegendTitle(),
      ContentsApi.RxCostSummaryChartLegend,
    );

    const expectedLegendItems = this.buildDynamicLegendItems(apiResponse);
    const legendItems = this.selectors.chartLegendItems();

    for (let i = 0; i < expectedLegendItems.length; i++) {
      await expect(legendItems.nth(i)).toHaveText(expectedLegendItems[i]);
    }
  }
}
