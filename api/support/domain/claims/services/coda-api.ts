import { APIRequestContext } from "@playwright/test";
import { EligibilitySrcCd } from "../constants";
import { CodaApiResponse } from "../models/coda-api-response";

/**
 * CODA Accums API client.
 *
 * Uses the same CODA M2M OAuth2 token flow as ClaimPBCAPI.
 *
 * Required env vars:
 *  CODA_URL                - CODA Accums API base URL (can include path)
 *  CIGNA_OKTA_T1_TOKEN_URL - Okta T1 base URL (e.g. https://t1-cigna.oktapreview.com)
 *  CODA_CLIENT_ID          - CODA OAuth2 client ID
 *  CODA_CLIENT_SECRET      - CODA OAuth2 client secret
 * Optional:
 *  CODA_SCOPE              - OAuth2 scope (default: fixed_accums_read)
 */
export class CodaAPI {
  constructor(private readonly request: APIRequestContext) {}

  async getCodaAPIResponse(params: {
    eligibilitySrcCd?: EligibilitySrcCd;
    accountNumber: string;
    subscriberId: string;
    startDate: string;
    endDate: string;
    patientId?: string;
  }): Promise<CodaApiResponse> {
    const codaUrl = process.env.CODA_URL ?? "";
    if (!codaUrl) {
      throw new Error("CODA_URL environment variable is not set");
    }

    const codaToken = await this.getCodaM2MToken();

    const response = await this.request.post(codaUrl, {
      headers: {
        Authorization: `Bearer ${codaToken}`,
        "Content-Type": "application/json",
        "X-Transaction-Id": "13lettersid",
        "X-Req-App": "mycigna",
      },
      data: {
        eligibilitySrcCd: params.eligibilitySrcCd ?? EligibilitySrcCd.CED,
        accountNum: params.accountNumber,
        subscriberId: params.subscriberId,
        ...(params.patientId ? { patId: params.patientId } : {}),
        startDate: params.startDate,
        endDate: params.endDate,
      },
    });

    if (!response.ok()) {
      throw new Error(
        `CODA Accums failed ${response.status()}: ${await response.text()}`,
      );
    }

    return (await response.json()) as CodaApiResponse;
  }

  private async getCodaM2MToken(): Promise<string> {
    const tokenBaseUrl = process.env.CIGNA_OKTA_T1_TOKEN_URL ?? "";
    const clientId = process.env.CODA_CLIENT_ID ?? "";
    const clientSecret = process.env.CODA_CLIENT_SECRET ?? "";
    const scope = process.env.CODA_SCOPE ?? "fixed_accums_read";

    if (!tokenBaseUrl || !clientId || !clientSecret) {
      throw new Error(
        "Missing CODA M2M token env vars: CIGNA_OKTA_T1_TOKEN_URL, CODA_CLIENT_ID, CODA_CLIENT_SECRET",
      );
    }

    const tokenEndpoint = `${tokenBaseUrl}/oauth2/default/v1/token`;
    const body = new URLSearchParams({
      grant_type: "client_credentials",
      client_id: clientId,
      client_secret: clientSecret,
      scope,
    });

    const tokenResponse = await this.request.post(tokenEndpoint, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      data: body.toString(),
    });

    if (!tokenResponse.ok()) {
      throw new Error(
        `CODA M2M token request failed ${tokenResponse.status()}: ${await tokenResponse.text()}`,
      );
    }

    const tokenJson = (await tokenResponse.json()) as { access_token?: string };
    const accessToken = tokenJson.access_token;
    if (!accessToken) {
      throw new Error("CODA M2M token response missing access_token");
    }
    return accessToken;
  }
}
