import type { MedicalClaimSummaryScenario } from "../../../../fixtures/claims/data-provider/claims-data-provider";
import { expect } from "@playwright/test";
import type {
  MedicalClaimSummaryItem,
  MedicalV2ClaimsSummaryResponse,
  PBCClaimItem,
  PBCClaimResponse,
} from "../models/claims.models";



export class MedicalSummaryUtils {
  findClaimInApiResponse(
    response: MedicalV2ClaimsSummaryResponse,
    claimId: string,
  ): MedicalClaimSummaryItem | undefined {
    return response.claims.find(
      (claim) =>
        claim.claimId === claimId ||
        claim.compositeClaimId === claimId ||
        claim.claimId?.includes(claimId) ||
        claim.compositeClaimId?.includes(claimId),
    );
  }

  findClaimInPbcResponse(
    response: PBCClaimResponse,
    claimId: string,
  ): PBCClaimItem | undefined {
    const items = response.claims ?? response.claimSummary ?? [];
    return items.find(
      (claim) =>
        claim.claimId === claimId ||
        claim.compositeClaimId === claimId ||
        claim.claimId?.includes(claimId) ||
        claim.compositeClaimId?.includes(claimId),
    );
  }

  validateMedicalSummaryAgainstPBC(
    apiResponse: MedicalV2ClaimsSummaryResponse,
    pbcResponse: PBCClaimResponse,
    scenario: MedicalClaimSummaryScenario,
  ): void {
    const apiClaim = this.findClaimInApiResponse(apiResponse, scenario.claimID);
    const pbcClaim = this.findClaimInPbcResponse(pbcResponse, scenario.claimID);

    expect(apiClaim, `API response should contain claim ${scenario.claimID}`).toBeDefined();
    expect(pbcClaim, `PBC response should contain claim ${scenario.claimID}`).toBeDefined();

    if (!apiClaim || !pbcClaim) {
      return;
    }

    if (apiClaim.claimStatus && pbcClaim.claimStatus) {
      expect(apiClaim.claimStatus).toBe(pbcClaim.claimStatus);
    }

    if (apiClaim.billedAmount !== undefined && pbcClaim.billedAmount !== undefined) {
      expect(apiClaim.billedAmount).toBe(pbcClaim.billedAmount);
    }

    if (apiClaim.planPaidAmount !== undefined && pbcClaim.planPaidAmount !== undefined) {
      expect(apiClaim.planPaidAmount).toBe(pbcClaim.planPaidAmount);
    }

    if (apiClaim.memberResponsibilityAmount !== undefined && pbcClaim.memberResponsibilityAmount !== undefined) {
      expect(apiClaim.memberResponsibilityAmount).toBe(pbcClaim.memberResponsibilityAmount);
    }
  }
}

export const medicalSummaryUtils = new MedicalSummaryUtils();
