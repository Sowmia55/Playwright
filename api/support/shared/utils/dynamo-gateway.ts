import { APIRequestContext } from "@playwright/test";
import type { DynamoQuery, DynamoQueryResponse } from "../models/dynamo";
import { awsGatewayBase } from "../../domain/iam/pbc/services/aws-gateway";

export class DynamoGateway {
  private request: APIRequestContext;

  constructor(request: APIRequestContext) {
    this.request = request;
  }

  async queryDynamo<TItem>(dynamoQuery: DynamoQuery): Promise<DynamoQueryResponse<TItem>> {
    const response = await this.request.post(
      `${awsGatewayBase()}/query/getDynamoResult`,
      {
        headers: { "Content-Type": "application/json" },
        data: dynamoQuery,
      },
    );

    if (!response.ok()) {
      const body = await response.text();
      throw new Error(`Dynamo query failed ${response.status()}: ${body}`);
    }

    return (await response.json()) as DynamoQueryResponse<TItem>;
  }
}
