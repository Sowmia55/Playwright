import { APIRequestContext } from "@playwright/test";
import { CODA_M2M_SCOPE } from "../../../shared/auth/constants";
import { PBCAPIViewQueryParams } from "../constants";
import type { PBCClaimResponse } from "../models/claims.models";

export class ClaimPBCAPI {
  private readonly pbcUrl: string;
  private readonly tokenUrl: string;
  private readonly clientId: string;
  private readonly clientSecret: string;

  constructor(private readonly request: APIRequestContext) {
    const pbcUrl = process.env.CLAIM_PBC_URL;
    const tokenUrl = process.env.CIGNA_OKTA_T1_TOKEN_URL;
    const clientId = process.env.CODA_CLIENT_ID;
    const clientSecret = process.env.CODA_CLIENT_SECRET;

    if (!pbcUrl || !tokenUrl || !clientId || !clientSecret) {
      throw new Error(
        "Missing PBC env vars: CLAIM_PBC_URL, CIGNA_OKTA_T1_TOKEN_URL, CODA_CLIENT_ID, CODA_CLIENT_SECRET",
      );
    }

    this.pbcUrl = pbcUrl.replace(/\/$/, "");
    this.tokenUrl = tokenUrl.replace(/\/$/, "");
    this.clientId = clientId;
    this.clientSecret = clientSecret;
  }

  private async getM2MToken(): Promise<string> {
    const response = await this.request.post(`${this.tokenUrl}/oauth2/default/v1/token`, {
      form: {
        grant_type: "client_credentials",
        client_id: this.clientId,
        client_secret: this.clientSecret,
        scope: CODA_M2M_SCOPE,
      },
    });

    if (!response.ok()) {
      const body = await response.text();
      throw new Error(`CODA M2M token failed: ${response.status()} ${body}`);
    }

    const json = (await response.json()) as { access_token: string };
    return json.access_token;
  }

  async getClaimPBCAPIResponse(
    memberId: string,
    view: PBCAPIViewQueryParams,
    compositeClaimId: string,
    claimsSubmittedBySsoId: string,
  ): Promise<PBCClaimResponse> {
    const token = await this.getM2MToken();

    const response = await this.request.get(this.pbcUrl, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      params: {
        memberId,
        view,
        compositeClaimId,
        claimsSubmittedBySsoId,
      },
    });

    if (!response.ok()) {
      const body = await response.text();
      throw new Error(`PBC claim inquiry failed: ${response.status()} ${body}`);
    }

    return (await response.json()) as PBCClaimResponse;
  }
}
