import { RelCodes } from "@shared/domain/generic.constants";
import { ClaimsDateFilter } from "@shared/domain/claims/claim-constants";

export interface PharmacyErrorDataSet {
  additionalDetailsMessage: string;
}

export interface PharmacyEobDataSet {
  ssoId: string;
  scenarioDescription: string;
  claimID: string;
  patientRelCode: RelCodes;
  dateRange: ClaimsDateFilter;
  documentType: string;
  isSmoke?: boolean;
}

export interface PharmacyRxCostSummaryDataSet {
  ssoId: string;
  scenarioDescription: string;
  patientRelCode: RelCodes;
  idCardExtn?: string;
  dateRange: ClaimsDateFilter;
  isSmoke?: boolean;
}

// —— Vision Data Sets ——

export interface VisionDataSet {
  ssoId: string;
  scenarioDescription: string;
}
