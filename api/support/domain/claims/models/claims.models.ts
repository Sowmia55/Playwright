import type { Metadata } from "../../../shared/models/metadata";

export interface ClaimUserProfileResponse {
  metadata: Metadata;
  claimUserProfile: {
    members: ClaimProfileMember[];
  };
}

export interface ClaimProfileMember {
  memberIdentifier: string;
  firstName: string;
  lastName: string;
  relationshipCode: string;
  dateOfBirth?: string;
}

export interface IdentityFamilyResponse {
  metadata?: Metadata;
  familyMembers: IdentityFamilyMember[];
}

export interface IdentityFamilyMember {
  memberId: string;
  firstName: string;
  lastName: string;
  relationshipCode: string;
}

export interface MedicalV2ClaimsSummaryResponse {
  metadata: Metadata;
  claims: MedicalClaimSummaryItem[];
}

export interface MedicalClaimSummaryItem {
  claimId: string;
  compositeClaimId?: string;
  claimStatus?: string;
  serviceDate?: string;
  processedDate?: string;
  providerName?: string;
  patientFirstName?: string;
  patientLastName?: string;
  billedAmount?: number;
  allowedAmount?: number;
  planPaidAmount?: number;
  memberResponsibilityAmount?: number;
  claimType?: string;
}

export interface PBCClaimResponse {
  metadata?: Metadata;
  claims?: PBCClaimItem[];
  claimSummary?: PBCClaimItem[];
}

export interface PBCClaimItem {
  compositeClaimId?: string;
  claimId?: string;
  claimStatus?: string;
  serviceDate?: string;
  processedDate?: string;
  providerName?: string;
  billedAmount?: number;
  allowedAmount?: number;
  planPaidAmount?: number;
  memberResponsibilityAmount?: number;
}
