import { APIRequestContext } from "@playwright/test";

export function awsGatewayBase(): string {
  const base = process.env.AWS_GATEWAY_URL ?? "";
  if (!base) {
    throw new Error("AWS_GATEWAY_URL environment variable is not set");
  }

  const normalizedBase = base.replace(/\/$/, "");
  return normalizedBase.endsWith("/aws/v1") ? normalizedBase : `${normalizedBase}/aws/v1`;
}

export function awsGatewayRoot(): string {
  const base = process.env.AWS_GATEWAY_URL ?? "";
  if (!base) {
    throw new Error("AWS_GATEWAY_URL environment variable is not set");
  }
  return base.replace(/\/$/, "").replace(/\/aws\/v1$/, "");
}

export async function postAwsQuery(
  request: APIRequestContext,
  path: string,
  sql: string,
  label: string,
): Promise<{ data: Record<string, string>[] }> {
  const configuredPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${awsGatewayRoot()}${configuredPath}`;
  const response = await request.post(url, {
    headers: { "Content-Type": "application/json" },
    data: { query: sql },
  });

  if (!response.ok()) {
    const body = await response.text();
    throw new Error(`${label} failed ${response.status()}: ${body}`);
  }

  const json = (await response.json()) as { data?: Record<string, string>[] };
  return { data: json.data ?? [] };
}
