import { APIRequestContext } from "@playwright/test";
import { awsGatewayBase } from "./aws-gateway";

export interface DynamoRegistrationPayload {
  env: string;
  tableName: string;
  item: Record<string, unknown>;
}

export async function putDynamoItem(
  request: APIRequestContext,
  payload: DynamoRegistrationPayload,
): Promise<unknown> {
  const response = await request.post(`${awsGatewayBase()}/query/putDynamoItem`, {
    headers: { "Content-Type": "application/json" },
    data: payload,
  });

  if (!response.ok()) {
    const body = await response.text();
    throw new Error(`Dynamo registration failed ${response.status()}: ${body}`);
  }

  return response.json();
}
