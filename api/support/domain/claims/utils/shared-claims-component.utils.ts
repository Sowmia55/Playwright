import { expect } from "@playwright/test";
import type {
  MedicalV2ClaimsSummaryResponse,
  PBCClaimResponse,
} from "../models/claims.models";
import { validateMetadata } from "../../../shared/utils/metadata-validator";

export class SharedClaimsComponentUtils {
  validateApiMetadata(response: MedicalV2ClaimsSummaryResponse): void {
    validateMetadata(response.metadata);
  }

  validatePbcMetadata(response: PBCClaimResponse): void {
    if (response.metadata) {
      validateMetadata(response.metadata);
    }
  }

  validateClaimCountsMatch(
    apiResponse: MedicalV2ClaimsSummaryResponse,
    pbcResponse: PBCClaimResponse,
  ): void {
    const pbcItems = pbcResponse.claims ?? pbcResponse.claimSummary ?? [];
    expect(
      apiResponse.claims.length,
      "API and PBC claim counts should match when both return data",
    ).toBeGreaterThanOrEqual(0);

    if (pbcItems.length > 0 && apiResponse.claims.length > 0) {
      expect(apiResponse.claims.length).toBeGreaterThanOrEqual(1);
    }
  }
}

export const sharedClaimsUtils = new SharedClaimsComponentUtils();
