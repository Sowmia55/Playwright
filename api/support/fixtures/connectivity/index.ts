import { test as base } from "@playwright/test";
import { claimsApiFixtures, type ClaimsApiFixtures } from "../claims/claims-api.fixtures";
import { federationFixtures, type FederationFixtures } from "../iam/federation.fixtures";
import { sharedDynamoFixtures, type SharedDynamoFixtures } from "../shared/dynamodb.fixtures";

export type ConnectivityFixtures = SharedDynamoFixtures &
  FederationFixtures &
  Pick<ClaimsApiFixtures, "getElasticSearchApi">;

export const connectivityFixtures = {
  ...sharedDynamoFixtures,
  ...federationFixtures,
  getElasticSearchApi: claimsApiFixtures.getElasticSearchApi,
};

export const test = base.extend<ConnectivityFixtures>(connectivityFixtures);

export { type SharedDynamoFixtures, sharedDynamoFixtures } from "../shared/dynamodb.fixtures";
export { type FederationFixtures, federationFixtures } from "../iam/federation.fixtures";
