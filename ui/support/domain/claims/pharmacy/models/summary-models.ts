export interface UserProfileMember {
  memberIdentifier: string;
  firstName: string;
  lastName: string;
  relationshipCode: string;
  idCardExtension?: string;
}

export interface UserProfileResponse {
  claimUserProfile: {
    members: UserProfileMember[];
  };
}
