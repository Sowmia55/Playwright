import { APIRequestContext } from "@playwright/test";
import { ClaimsAPI } from "../../domain/claims/services/claims-api";
import { ClaimsIdentityAPI } from "../../domain/claims/services/claims-identity-api";
import { ClaimPBCAPI } from "../../domain/claims/services/pbc-api";
import { ElasticSearchAPI } from "../../domain/claims/services/elastic-search-api";
import { getAuth0AccessToken } from "../../shared/auth/my-cigna-auth0";

export type ClaimsApiFixtures = {
  getClaimsApi: (userName: string) => Promise<ClaimsAPI>;
  getIdentityApi: (userName: string) => Promise<ClaimsIdentityAPI>;
  getClaimPBCApi: () => ClaimPBCAPI;
  getElasticSearchApi: () => ElasticSearchAPI;
};

export const claimsApiFixtures = {
  getClaimsApi: async (
    { request }: { request: APIRequestContext },
    use: (value: (userName: string) => Promise<ClaimsAPI>) => Promise<void>,
  ) => {
    await use(async (userName: string) => {
      const token = await getAuth0AccessToken(userName);
      if (!token) {
        throw new Error(`Failed to get Auth0 token for user: ${userName}`);
      }
      return new ClaimsAPI(request, token);
    });
  },

  getIdentityApi: async (
    { request }: { request: APIRequestContext },
    use: (value: (userName: string) => Promise<ClaimsIdentityAPI>) => Promise<void>,
  ) => {
    await use(async (userName: string) => {
      const token = await getAuth0AccessToken(userName);
      if (!token) {
        throw new Error(`Failed to get Auth0 token for user: ${userName}`);
      }
      return new ClaimsIdentityAPI(request, token);
    });
  },

  getClaimPBCApi: async (
    { request }: { request: APIRequestContext },
    use: (value: () => ClaimPBCAPI) => Promise<void>,
  ) => {
    await use(() => new ClaimPBCAPI(request));
  },

  getElasticSearchApi: async (
    { request }: { request: APIRequestContext },
    use: (value: () => ElasticSearchAPI) => Promise<void>,
  ) => {
    await use(() => new ElasticSearchAPI(request));
  },
};
