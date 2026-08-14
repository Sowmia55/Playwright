import { APIRequestContext } from "@playwright/test";
import type { DynamoQuery, DynamoQueryResponse } from "../models/dynamo";
import { DynamoGateway } from "./dynamo-gateway";

export class DynamoDBUtil {
  private dynamoGateway: DynamoGateway;
  private dynamoEnv: string;

  constructor(request: APIRequestContext) {
    this.dynamoGateway = new DynamoGateway(request);
    this.dynamoEnv = process.env.DYNAMO_ENV ?? "test";
  }

  get environment(): string {
    return this.dynamoEnv;
  }

  async queryTable<TItem>(dynamoQuery: Omit<DynamoQuery, "env">): Promise<DynamoQueryResponse<TItem>> {
    return this.dynamoGateway.queryDynamo<TItem>({
      env: this.dynamoEnv,
      ...dynamoQuery,
    });
  }
}
