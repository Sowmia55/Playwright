export enum ClaimType {
  Pharmacy = "Pharmacy",
  Medical = "Medical",
}

export enum ClaimsDateFilter {
  YearToDate = "YearToDate",
  PriorYear = "PriorYear",
}

export enum DocumentType {
  EOB = "EOB",
}

/** CMS content keys resolved from intercepted ContentJSON payloads. */
export enum ContentsApi {
  RxCostSummaryPageTitle = "rxCostSummary.pageTitle",
  RxCostSummarySubTextPriorYear = "rxCostSummary.subTextPriorYear",
  RxCostSummarySubTextCurrentYear = "rxCostSummary.subTextCurrentYear",
  RxCostSummaryTotalSavingsLabel = "rxCostSummary.totalSavingsLabel",
  RxCostSummaryFullPriceLabel = "rxCostSummary.fullPriceLabel",
  RxCostSummaryFullPriceDescription = "rxCostSummary.fullPriceDescription",
  RxCostSummaryPlanSavingsLabel = "rxCostSummary.planSavingsLabel",
  RxCostSummaryPlanSavingsDescription = "rxCostSummary.planSavingsDescription",
  RxCostSummaryPlanPaidLabel = "rxCostSummary.planPaidLabel",
  RxCostSummaryPlanPaidDescription = "rxCostSummary.planPaidDescription",
  RxCostSummaryPlanDiscountsLabel = "rxCostSummary.planDiscountsLabel",
  RxCostSummaryPlanDiscountsDescription = "rxCostSummary.planDiscountsDescription",
  RxCostSummaryHraLabel = "rxCostSummary.hraLabel",
  RxCostSummaryHraDescription = "rxCostSummary.hraDescription",
  RxCostSummaryYouPaidLabel = "rxCostSummary.youPaidLabel",
  RxCostSummaryCopayAssistanceFootnote = "rxCostSummary.copayAssistanceFootnote",
  RxCostSummaryAdditionalCostAlertTitle = "rxCostSummary.additionalCostAlertTitle",
  RxCostSummaryChartFullPrice = "rxCostSummary.chartFullPrice",
  RxCostSummaryChartLegend = "rxCostSummary.chartLegend",
  RxCostSummaryChartPlanSavings = "rxCostSummary.chartPlanSavings",
  RxCostSummaryChartPlanPaid = "rxCostSummary.chartPlanPaid",
  RxCostSummaryChartPlanDiscounts = "rxCostSummary.chartPlanDiscounts",
  RxCostSummaryChartHra = "rxCostSummary.chartHra",
  RxCostSummaryChartYouPaid = "rxCostSummary.chartYouPaid",
}
