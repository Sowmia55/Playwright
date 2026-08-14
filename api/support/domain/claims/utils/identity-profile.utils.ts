import type { ClaimUserProfileResponse } from "../models/claims.models";

export function getPatientFirstNameMatchingRelCode(
  profile: ClaimUserProfileResponse,
  patientRelCode: string,
): string {
  const member = profile.claimUserProfile.members.find(
    (m) => m.relationshipCode.toUpperCase() === patientRelCode.toUpperCase(),
  );

  if (!member?.firstName) {
    throw new Error(
      `No claim profile member found with relationshipCode "${patientRelCode}"`,
    );
  }

  return member.firstName;
}

export function getMemberIdentifierMatchingName(
  profile: ClaimUserProfileResponse,
  firstName: string,
): string {
  const member = profile.claimUserProfile.members.find(
    (m) => m.firstName.toLowerCase() === firstName.toLowerCase(),
  );

  if (!member?.memberIdentifier) {
    throw new Error(`No memberIdentifier found for firstName "${firstName}"`);
  }

  return member.memberIdentifier;
}
