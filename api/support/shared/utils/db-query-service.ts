import { APIRequestContext } from "@playwright/test";
import { getLegacyQeDbGatewayBaseUrl } from "@shared/domain/qe-api-environment";
import type { DataQueryResults } from "../models/db-models";

export class Db2QueryService {
  private request: APIRequestContext;
  private baseUrl: string;
  private dbName: string;

  constructor(request: APIRequestContext) {
    this.request = request;
    this.baseUrl = getLegacyQeDbGatewayBaseUrl();
    this.dbName = process.env.APP_ENV_DB2 ?? "DB2";
  }

  async queryDB(query: string): Promise<DataQueryResults> {
    const url = `${this.baseUrl}/db/v2/query/${this.dbName.toUpperCase()}`;
    const response = await this.request.post(url, {
      headers: { "Content-Type": "application/json" },
      data: { query },
    });

    if (!response.ok()) {
      const body = await response.text();
      throw new Error(`DB2 query failed ${response.status()}: ${body}`);
    }

    return (await response.json()) as DataQueryResults;
  }
}
