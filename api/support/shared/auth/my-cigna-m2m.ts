import { APIRequestContext } from "@playwright/test";
import { CODA_M2M_SCOPE } from "./constants";
import { awsGatewayBase } from "../../domain/iam/pbc/services/aws-gateway";

const PARAMETER_STORE_PATH = "/query/getFromParameterStore";

export async function getM2MToken(
  request: APIRequestContext,
  scope: string = CODA_M2M_SCOPE,
): Promise<string> {
  const tokenBaseUrl = process.env.CIGNA_OKTA_T1_TOKEN_URL ?? "";
  const clientId = process.env.CODA_CLIENT_ID ?? "";
  const clientSecret = process.env.CODA_CLIENT_SECRET ?? "";

  if (!tokenBaseUrl || !clientId || !clientSecret) {
    throw new Error(
      "Missing M2M token env vars: CIGNA_OKTA_T1_TOKEN_URL, CODA_CLIENT_ID, CODA_CLIENT_SECRET",
    );
  }

  const tokenEndpoint = `${tokenBaseUrl.replace(/\/$/, "")}/oauth2/default/v1/token`;
  const body = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: clientId,
    client_secret: clientSecret,
    scope,
  });

  const tokenResponse = await request.post(tokenEndpoint, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    data: body.toString(),
  });

  if (!tokenResponse.ok()) {
    throw new Error(
      `M2M token request failed ${tokenResponse.status()}: ${await tokenResponse.text()}`,
    );
  }

  const tokenJson = (await tokenResponse.json()) as { access_token?: string };
  const accessToken = tokenJson.access_token;
  if (!accessToken) {
    throw new Error("M2M token response missing access_token");
  }

  return accessToken;
}

export async function getParameterStoreValue(parameterName: string): Promise<string> {
  const url = `${awsGatewayBase()}${PARAMETER_STORE_PATH}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ Name: parameterName }),
  });

  if (!response.ok) {
    throw new Error(
      `Parameter Store request failed ${response.status}: ${await response.text()}`,
    );
  }

  const json = (await response.json()) as { Parameter?: { Value?: string }; Value?: string };
  const value = json.Parameter?.Value ?? json.Value;
  if (!value) {
    throw new Error(`Parameter Store response missing value for ${parameterName}`);
  }

  return value;
}
