// Rx Cost Summary / Prescription Costs and Savings test data registry - ported from
// apps/my-cigna-e2e/src/fixtures/claims/pharmacy/rx-cost-summary-data-registry.ts
//
// Each scenario validates the cost breakdown detail page after clicking "Go to cost breakdown".

import { RelCodes } from "@shared/domain/generic.constants";
import { ClaimsDateFilter } from "@shared/domain/claims/claim-constants";
import { PharmacyRxCostSummaryDataSet } from "../data-provider";

export const RxCostSummaryScenarios: PharmacyRxCostSummaryDataSet[] = [
  {
    scenarioDescription: "TC_01 Validating Rx Cost Summary page for Subscriber in Current Year",
    ssoId: "skhoubo",
    patientRelCode: RelCodes.Subscriber,
    dateRange: ClaimsDateFilter.YearToDate,
    isSmoke: true,
    idCardExtn: "01",
  },
  {
    scenarioDescription: "TC_02 Validating Rx Cost Summary page for Subscriber with HRA",
    ssoId: "kayleauhplfequuuceie99",
    patientRelCode: RelCodes.Subscriber,
    dateRange: ClaimsDateFilter.PriorYear,
    isSmoke: false,
    idCardExtn: "01",
  },
  {
    scenarioDescription: "TC_03 Validating Rx Cost Summary page for Subscriber with Additional Cost",
    ssoId: "zurilyshmxelseokgdiaati1973",
    patientRelCode: RelCodes.Subscriber,
    dateRange: ClaimsDateFilter.YearToDate,
    isSmoke: false,
    idCardExtn: "01",
  },
];

export const RxCostSummaryPAMScenario: PharmacyRxCostSummaryDataSet[] = [];
