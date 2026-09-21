/**
 * Rx Cost Summary / Prescription Costs and Savings page API models
 * Maps to the BFF endpoint response shape: /my/claims/v2/costSummary/
 */

export interface RxCostSummaryCoverage {
  account: string;
  ami: string;
  idCardExtension: string;
  aggregationBeginDate: string;
  aggregationEndDate: string;
}

export interface RxCostSummaryPatient {
  firstName: string;
  originalFirstName: string;
}

export interface RxCostSummaryAggregation {
  totalCostAmount: number;
  negotiatedDiscountAmount: number;
  negotiatedDiscountPercent: number;
  discountsAndRebatesAmount: number;
  discountsAndRebatesPercent: number;
  planPaidAmount: number;
  planPaidPercent: number;
  additionalCostAmount: number;
  additionalCostPercent: number;
  memberLiabilityAmount: number;
  memberLiabilityPercent: number;
  hraPaidAmount?: number;
  hraPaidPercent?: number;
}

export interface RxCostSummaryResponse {
  coverages: RxCostSummaryCoverage[];
  patient: RxCostSummaryPatient;
  aggregation: RxCostSummaryAggregation;
}
