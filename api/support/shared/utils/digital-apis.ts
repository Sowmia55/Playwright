import { APIRequestContext } from "@playwright/test";
import { getLegacyQeDbGatewayBaseUrl } from "@shared/domain/qe-api-environment";
import type { ILDAPData } from "../../domain/iam/federations/models/ldap-response";

function stripTrailingSlash(url: string): string {
  return url.replace(/\/$/, "");
}

function getQeDigitalUtilsPocBaseUrl(): string {
  const explicit = [
    process.env.QE_DIGITAL_UTILS_BASE_URL,
    process.env.QE_DIGITAL_UTILS_POC_BASE_URL,
    process.env.QE_ENV_API_URL,
  ]
    .map((s) => s?.trim())
    .find(Boolean);

  if (explicit) {
    return stripTrailingSlash(explicit);
  }

  return getLegacyQeDbGatewayBaseUrl();
}

function mongoQueryUrl(dbType: string): string {
  const mongoKey = process.env.APP_ENV_MONGO ?? dbType;
  return `${getQeDigitalUtilsPocBaseUrl()}/db/v2/getMongoResult/${mongoKey}`;
}

export async function postMongoQuery(
  request: APIRequestContext,
  dbType: string,
  body: unknown,
): Promise<{ status: number; body: unknown }> {
  const response = await request.post(mongoQueryUrl(dbType), {
    data: body,
    failOnStatusCode: false,
  });

  return {
    status: response.status(),
    body: await response.json().catch(() => response.text()),
  };
}

export async function queryFindCareElasticIndex<T>(
  request: APIRequestContext,
  index: string,
  body: unknown,
  size = 1,
): Promise<T> {
  const gatewayUrl = process.env.AWS_GATEWAY_URL;
  const elasticNode = process.env.ELASTIC_SEARCH_URL ?? process.env.FIND_CARE_ELASTIC_NODE;

  if (!gatewayUrl) {
    throw new Error("AWS_GATEWAY_URL environment variable is not set");
  }
  if (!elasticNode) {
    throw new Error("ELASTIC_SEARCH_URL or FIND_CARE_ELASTIC_NODE is not set");
  }

  const normalizedGateway = stripTrailingSlash(gatewayUrl);
  const response = await request.post(`${normalizedGateway}/aws/v1/query/elastic`, {
    headers: { "Content-Type": "application/json" },
    data: {
      node: elasticNode,
      queryToFilter: {
        index,
        method: "GET",
        body,
        size: String(size),
      },
    },
  });

  if (!response.ok()) {
    const errorBody = await response.text();
    throw new Error(`FindCare elastic query failed ${response.status()}: ${errorBody}`);
  }

  return (await response.json()) as T;
}

export async function postLdapQuery(
  request: APIRequestContext,
  dnQuery: string,
): Promise<ILDAPData> {
  const response = await request.post(`${getLegacyQeDbGatewayBaseUrl()}/data/v1/ldap`, {
    headers: { "Content-Type": "application/json" },
    data: { query: dnQuery },
  });

  if (!response.ok()) {
    const body = await response.text();
    throw new Error(`LDAP query failed ${response.status()}: ${body}`);
  }

  return (await response.json()) as ILDAPData;
}
