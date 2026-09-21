import { expect, Page } from "@playwright/test";
import { RelCodes } from "@shared/domain/generic.constants";
import { ClaimType, ClaimsDateFilter } from "@shared/domain/claims/claim-constants";
import { ClaimSummarySelectors } from "../selectors/summary-selectors";
import { UserProfileResponse } from "../models/summary-models";

export class PharmacySummaryUtils {
  public selectors: ClaimSummarySelectors;

  constructor(private readonly page: Page) {
    this.selectors = new ClaimSummarySelectors(page);
  }

  getPatientFirstNameFromUserProfile(
    profile: UserProfileResponse,
    patientRelCode: RelCodes,
    idCardExtn?: string,
  ): string | undefined {
    const member = profile.claimUserProfile.members.find((m) => {
      const relMatch =
        m.relationshipCode.toUpperCase() === patientRelCode.toUpperCase();
      const extMatch = idCardExtn ? m.idCardExtension === idCardExtn : true;
      return relMatch && extMatch;
    });

    return member?.firstName;
  }

  async selectClaimType(claimType: ClaimType): Promise<void> {
    const tab = this.selectors.claimTypeTab(claimType);
    await expect(tab).toBeVisible({ timeout: 15_000 });
    await tab.click();
  }

  async selectFamilyMember(firstName: string): Promise<void> {
    const dropdown = this.selectors.familyMemberDropdown();
    if (await dropdown.isVisible()) {
      await dropdown.click();
    }
    await this.selectors.familyMemberOption(firstName).click();
  }

  async selectClaimDateRange(dateRange: ClaimsDateFilter): Promise<void> {
    const label =
      dateRange === ClaimsDateFilter.YearToDate ? "year to date" : "prior year";
    await this.selectors.dateRangeOption(label).click();
  }

  async validateRxCostSummaryBanner(dateRange: ClaimsDateFilter): Promise<void> {
    await expect(this.selectors.rxCostSummaryBanner()).toBeVisible({ timeout: 30_000 });
    await expect(this.selectors.goToCostBreakdownLink()).toBeVisible();

    if (dateRange === ClaimsDateFilter.PriorYear) {
      await expect(this.selectors.rxCostSummaryBanner()).toContainText(/prior/i);
    }
  }
}
