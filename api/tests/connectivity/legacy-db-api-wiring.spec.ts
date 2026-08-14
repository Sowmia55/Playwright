import { expect } from "@playwright/test";
import { getLegacyQeDbGatewayBaseUrl } from "@shared/domain/qe-api-environment";
import { Tags } from "@shared/domain/tags";
import { test } from "../../support/fixtures/connectivity";
import { awsGatewayBase, awsGatewayRoot } from "../../support/domain/iam/pbc/services/aws-gateway";
import {
  getUserDemographicQueryString,
  postDb2Query,
  postIborQuery,
} from "../../support/domain/iam/pbc/utils/db2-ibor-helpers";
import { getDnString } from "../../support/domain/iam/federations/services/ldap-gateway";
import { postMongoQuery } from "../../support/shared/utils/digital-apis";
import { getM2MToken } from "../../support/shared/auth/my-cigna-m2m";

function hasEnv(...keys: string[]): boolean {
  return keys.every((key) => Boolean(process.env[key]?.trim()));
}

test.describe("Legacy DB / API connectivity wiring", { tag: [Tags.SMOKE, Tags.IAM] }, () => {
  test("fixtures resolve and clients construct", async ({
    getDynamoDBUtil,
    getDb2QueryService,
    getLdapGateway,
  }) => {
    const dynamo = getDynamoDBUtil();
    const db2 = await getDb2QueryService();
    const ldap = getLdapGateway();

    expect(dynamo.environment).toBeTruthy();
    expect(db2).toBeDefined();
    expect(ldap).toBeDefined();
  });

  test("legacy QE gateway URL resolves", () => {
    const url = getLegacyQeDbGatewayBaseUrl();
    expect(url).toMatch(/^https?:\/\//);
  });

  test("LDAP DN helper formats SSO id", () => {
    expect(getDnString("testuser1")).toContain("uid=testuser1");
  });

  test("IBOR demographic SQL helper returns a query string", () => {
    const sql = getUserDemographicQueryString("123456789");
    expect(sql).toContain("123456789");
  });

  test("ElasticSearchAPI fixture constructs when ELASTIC_SEARCH_URL is set", async ({
    getElasticSearchApi,
  }) => {
    test.skip(!hasEnv("AWS_GATEWAY_URL", "ELASTIC_SEARCH_URL"), "AWS_GATEWAY_URL and ELASTIC_SEARCH_URL required");

    const esApi = getElasticSearchApi();
    expect(esApi).toBeDefined();
  });

  test("ElasticSearchAPI throws when ELASTIC_SEARCH_URL is missing", async ({ request }) => {
    const { ElasticSearchAPI } = await import(
      "../../support/domain/claims/services/elastic-search-api"
    );
    const previousAws = process.env.AWS_GATEWAY_URL;
    const previousEs = process.env.ELASTIC_SEARCH_URL;

    process.env.AWS_GATEWAY_URL = "https://example.test";
    delete process.env.ELASTIC_SEARCH_URL;

    try {
      expect(() => new ElasticSearchAPI(request)).toThrow(/ELASTIC_SEARCH_URL/);
    } finally {
      if (previousAws === undefined) {
        delete process.env.AWS_GATEWAY_URL;
      } else {
        process.env.AWS_GATEWAY_URL = previousAws;
      }
      if (previousEs === undefined) {
        delete process.env.ELASTIC_SEARCH_URL;
      } else {
        process.env.ELASTIC_SEARCH_URL = previousEs;
      }
    }
  });
});

test.describe("Legacy DB / API live calls", { tag: [Tags.SMOKE, Tags.IAM] }, () => {
  test("legacy OpenShift DB2 query", async ({ getDb2QueryService }) => {
    test.skip(!hasEnv("QE_ENV_API_URL") && !hasEnv("IBOR_URL"), "QE_ENV_API_URL or IBOR_URL required");

    const db2 = await getDb2QueryService();
    const result = await db2.queryDB("SELECT 1 AS TEST_VALUE FROM SYSIBM.SYSDUMMY1");
    expect(result.data).toBeDefined();
  });

  test("AWS gateway DB2 query", async ({ request }) => {
    test.skip(!hasEnv("AWS_GATEWAY_URL"), "AWS_GATEWAY_URL required");

    const result = await postDb2Query(request, "SELECT 1 AS TEST_VALUE FROM SYSIBM.SYSDUMMY1");
    expect(Array.isArray(result.data)).toBe(true);
  });

  test("AWS gateway IBOR query", async ({ request }) => {
    test.skip(!hasEnv("AWS_GATEWAY_URL"), "AWS_GATEWAY_URL required");

    const result = await postIborQuery(
      request,
      getUserDemographicQueryString(process.env.IBOR_SMOKE_SUBSCRIBER_ID ?? "000000001"),
    );
    expect(Array.isArray(result.data)).toBe(true);
  });

  test("DynamoDB gateway query", async ({ getDynamoDBUtil }) => {
    test.skip(!hasEnv("AWS_GATEWAY_URL", "DYNAMO_SMOKE_TABLE"), "AWS_GATEWAY_URL and DYNAMO_SMOKE_TABLE required");

    const dynamo = getDynamoDBUtil();
    const tableName = process.env.DYNAMO_SMOKE_TABLE!;
    const result = await dynamo.queryTable<Record<string, unknown>>({
      tableName,
      keyConditionExpression: "pk = :pk",
      expressionAttributeValues: { ":pk": process.env.DYNAMO_SMOKE_PK ?? "smoke" },
    });

    expect(result.data).toBeDefined();
    expect(Array.isArray(result.data.Items)).toBe(true);
  });

  test("Elasticsearch gateway search", async ({ getElasticSearchApi }) => {
    test.skip(
      !hasEnv("AWS_GATEWAY_URL", "ELASTIC_SEARCH_URL", "ES_SMOKE_INDEX"),
      "AWS_GATEWAY_URL, ELASTIC_SEARCH_URL, and ES_SMOKE_INDEX required",
    );

    const esApi = getElasticSearchApi();
    const result = await esApi.searchIndex<{ hits?: unknown }>(
      process.env.ES_SMOKE_INDEX!,
      { query: { match_all: {} } },
      1,
    );

    expect(result).toBeDefined();
  });

  test("MongoDB gateway query", async ({ request }) => {
    test.skip(!hasEnv("APP_ENV_MONGO"), "APP_ENV_MONGO required");

    const result = await postMongoQuery(request, process.env.APP_ENV_MONGO!, {
      collection: process.env.MONGO_SMOKE_COLLECTION ?? "smoke",
      query: {},
      limit: 1,
    });

    expect(result.status).toBeGreaterThan(0);
    expect(result.body).toBeDefined();
  });

  test("LDAP lookup", async ({ getLdapGateway }) => {
    test.skip(!hasEnv("LDAP_SMOKE_SSO_ID"), "LDAP_SMOKE_SSO_ID required");

    const ldap = getLdapGateway();
    const result = await ldap.retrieveLDAPDetails(process.env.LDAP_SMOKE_SSO_ID!);
    expect(result).toBeDefined();
  });

  test("M2M token retrieval", async ({ request }) => {
    test.skip(
      !hasEnv("CIGNA_OKTA_T1_TOKEN_URL", "CODA_CLIENT_ID", "CODA_CLIENT_SECRET"),
      "CIGNA_OKTA_T1_TOKEN_URL, CODA_CLIENT_ID, and CODA_CLIENT_SECRET required",
    );

    const token = await getM2MToken(request);
    expect(token.length).toBeGreaterThan(0);
  });

  test("AWS gateway base URL normalizes /aws/v1 suffix", () => {
    test.skip(!hasEnv("AWS_GATEWAY_URL"), "AWS_GATEWAY_URL required");

    expect(awsGatewayBase()).toMatch(/\/aws\/v1$/);
    expect(awsGatewayRoot()).not.toMatch(/\/aws\/v1$/);
  });
});
