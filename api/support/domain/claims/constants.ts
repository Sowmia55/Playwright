export enum EligibilitySrcCd {
  CED = "CED",
}

export enum PBCAPIViewQueryParams {
  Summary = "summary",
  Detail = "detail",
}

export const CLAIM_PROFILE_PATH = "/my/claim-profile/v1/claim-user-profile";
export const MEDICAL_V2_SUMMARY_PATH = "/my/strategic/claims/v2/summary/medical";
export const IDENTITY_FAMILY_PATH = "/v1/family";

/** Default lookback window (days) for medical summary date range. */
export const MEDICAL_SUMMARY_LOOKBACK_DAYS = 365;
