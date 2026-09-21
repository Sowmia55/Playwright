/**
 * Rx Cost Summary / Prescription Costs and Savings page UI tests.
 * Validates the cost breakdown detail page accessed via "Go to cost breakdown" link from PDP summary.
 */

import { expect } from "@playwright/test";
import { test } from "../../../support/fixtures/claims/pharmacy.fixtures";
import { Tags } from "@shared/domain/tags";
import { login } from "../../../support/domain/auth/auth0-login";
import {
  navigate,
  getLatestInterceptedResponse,
} from "../../../support/helpers/navigation";
import {
  DeepLinks,
  APIEndPoints,
} from "../../../support/shared/constants/generic.constants";
import {
  RxCostSummaryPAMScenario,
  RxCostSummaryScenarios,
} from "../../../fixtures/claims/pharmacy/rx-cost-summary-data-registry";
import { ClaimType } from "../../../support/domain/claims/pharmacy/constants";
import { UserProfileResponse } from "../../../support/domain/claims/pharmacy/models/summary-models";

test.describe(
  "Validation of Rx Cost Summary / Prescription Costs and Savings",
  { tag: [Tags.CLAIMS, Tags.PHARMACY_CLAIMS] },
  () => {
    test.setTimeout(180_000);

    RxCostSummaryScenarios.forEach((data) => {
      const tagList = data.isSmoke ? [Tags.SMOKE] : [];

      test(
        `${data.scenarioDescription} - ${data.ssoId}`,
        { tag: tagList },
        async ({ page, pharmacySummaryUtils, rxCostSummaryUtils }) => {
          await login(page, data.ssoId);
          await navigate(page, DeepLinks.ClaimsSummary);

          const userProfileResponse =
            getLatestInterceptedResponse<UserProfileResponse>(
              APIEndPoints.CLAIMS_USER_PROFILE,
            );

          expect(
            userProfileResponse,
            "User profile response should be intercepted",
          ).toBeDefined();

          const patientFirstName =
            pharmacySummaryUtils.getPatientFirstNameFromUserProfile(
              userProfileResponse!,
              data.patientRelCode,
              data.idCardExtn,
            );

          await pharmacySummaryUtils.selectClaimType(ClaimType.Pharmacy);
          if (patientFirstName) {
            await pharmacySummaryUtils.selectFamilyMember(patientFirstName);
          }
          await pharmacySummaryUtils.selectClaimDateRange(data.dateRange);
          await pharmacySummaryUtils.validateRxCostSummaryBanner(data.dateRange);
          await rxCostSummaryUtils.clickGoToCostBreakdownLink();

          const apiResponse = rxCostSummaryUtils.getCostSummaryResponse();
          expect(apiResponse, "Cost summary API response should be captured").toBeDefined();

          await rxCostSummaryUtils.validatePageTitleAndSubtitle(
            apiResponse!,
            data.dateRange,
          );
          await rxCostSummaryUtils.validateTotalSavingsDateRange(apiResponse!);
          await rxCostSummaryUtils.validateTotalSavingsAmount(apiResponse!);
          await rxCostSummaryUtils.validateCostBreakdown(apiResponse!);
          await rxCostSummaryUtils.validateYouPaidFootnote();
          await rxCostSummaryUtils.validateAdditionalCostAlert(apiResponse!);
          await rxCostSummaryUtils.validateChartWidget(apiResponse!);
          await rxCostSummaryUtils.validateAndClickBackButtonAndNavigate();
        },
      );
    });

    RxCostSummaryPAMScenario.forEach((data) => {
      test(
        `${data.scenarioDescription} - ${data.ssoId}`,
        async ({ page, pharmacySummaryUtils, rxCostSummaryUtils }) => {
          await login(page, data.ssoId);
          await navigate(page, DeepLinks.ClaimsSummary);

          const userProfileResponse =
            getLatestInterceptedResponse<UserProfileResponse>(
              APIEndPoints.CLAIMS_USER_PROFILE,
            );

          expect(userProfileResponse).toBeDefined();

          const patientFirstName =
            pharmacySummaryUtils.getPatientFirstNameFromUserProfile(
              userProfileResponse!,
              data.patientRelCode,
              data.idCardExtn,
            );

          await pharmacySummaryUtils.selectClaimType(ClaimType.Pharmacy);
          if (patientFirstName) {
            await pharmacySummaryUtils.selectFamilyMember(patientFirstName);
          }
          await pharmacySummaryUtils.selectClaimDateRange(data.dateRange);
          await pharmacySummaryUtils.validateRxCostSummaryBanner(data.dateRange);
          await rxCostSummaryUtils.clickGoToCostBreakdownLink();

          const apiResponse = rxCostSummaryUtils.getCostSummaryResponse();
          expect(apiResponse).toBeDefined();

          await rxCostSummaryUtils.validateAndClickPriceAMedicationLink();
        },
      );
    });
  },
);
