import { APIRequestContext } from "@playwright/test";
import { postAwsQuery } from "../services/aws-gateway";

export async function postDb2Query(
  request: APIRequestContext,
  sql: string,
): Promise<{ data: Record<string, string>[] }> {
  const configuredPath = process.env.DB2_QUERY_PATH ?? "/db/v2/query/DB2F";
  return postAwsQuery(request, configuredPath, sql, "DB2 query");
}

export async function postIborQuery(
  request: APIRequestContext,
  sql: string,
): Promise<{ data: Record<string, string>[] }> {
  return postAwsQuery(request, "/db/v2/query/IBOR", sql, "IBOR query");
}

export function getUserDemographicQueryString(subscriberId: string): string {
  return `SELECT * FROM IBOR_USER_DEMOGRAPHIC WHERE SUBSCRIBER_ID = '${subscriberId}'`;
}
