import type { IdentityFamilyResponse } from "../models/claims.models";

/**
 * Builds the PBC memberId from identity family data and relationship code.
 */
export function buildClaimPBCMemberIdFromIdentity(
  identityFamily: IdentityFamilyResponse,
  patientRelCode: string,
): string {
  const member = identityFamily.familyMembers.find(
    (m) => m.relationshipCode.toUpperCase() === patientRelCode.toUpperCase(),
  );

  if (!member?.memberId) {
    throw new Error(
      `No family member found with relationshipCode "${patientRelCode}" for PBC memberId`,
    );
  }

  return member.memberId;
}
