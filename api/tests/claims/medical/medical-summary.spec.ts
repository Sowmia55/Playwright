import { test } from "../../../support/fixtures/claims";
import { medicalClaimSummaryData } from "../../../fixtures/claims/medical/summary-data-registry";
import { validateMetadata } from "../../../support/shared/utils/metadata-validator";
import { Tags } from "@shared/domain/tags";
import {
  getPatientFirstNameMatchingRelCode,
  getMemberIdentifierMatchingName,
} from "../../../support/domain/claims/utils/identity-profile.utils";
import { buildClaimPBCMemberIdFromIdentity } from "../../../support/domain/claims/utils/claims.utils";
import { PBCAPIViewQueryParams } from "../../../support/domain/claims/constants";

test.describe("Medical Claim Summary", { tag: [Tags.CLAIMS, Tags.MEDICAL] }, () => {
  for (const data of medicalClaimSummaryData) {
    test(`Validation of Claim Summary API for ${data.scenarioName}`, async ({
      getClaimsApi,
      getIdentityApi,
      getClaimPBCApi,
      medicalSummaryUtils,
      sharedClaimsUtils,
    }) => {
      const claimsApi = await getClaimsApi(data.ssoId);
      const claimPBCApi = getClaimPBCApi();
      const identityApi = await getIdentityApi(data.ssoId);

      const claimUserProfileResponseDetails = await claimsApi.getClaimUserProfile();
      validateMetadata(claimUserProfileResponseDetails.metadata);

      const identityFamily = await identityApi.getFamily();

      const firstName = getPatientFirstNameMatchingRelCode(
        claimUserProfileResponseDetails,
        data.patientRelCode,
      );
      const memberIdentifier = getMemberIdentifierMatchingName(
        claimUserProfileResponseDetails,
        firstName,
      );

      const claimSumResponse = await claimsApi.getMedicalV2ClaimsSummary(memberIdentifier);
      sharedClaimsUtils.validateApiMetadata(claimSumResponse);

      const pbcMemberId = buildClaimPBCMemberIdFromIdentity(
        identityFamily,
        data.patientRelCode,
      );
      const claimPBCResp = await claimPBCApi.getClaimPBCAPIResponse(
        pbcMemberId,
        PBCAPIViewQueryParams.Summary,
        data.claimID,
        data.ssoId,
      );
      sharedClaimsUtils.validatePbcMetadata(claimPBCResp);

      medicalSummaryUtils.validateMedicalSummaryAgainstPBC(
        claimSumResponse,
        claimPBCResp,
        data,
      );
      sharedClaimsUtils.validateClaimCountsMatch(claimSumResponse, claimPBCResp);
    });
  }
});
