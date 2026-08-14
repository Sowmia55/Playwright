import { APIRequestContext } from "@playwright/test";
import { awsGatewayRoot } from "../../iam/pbc/services/aws-gateway";

export interface ElasticSearchQueryBody {
  query?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface ElasticSearchGatewayResponse<T> {
  data?: T;
  hits?: {
    hits?: Array<{ _source?: T }>;
  };
}

export class ElasticSearchAPI {
  private request: APIRequestContext;
  private gatewayURL: string;
  private elasticNode: string;

  constructor(request: APIRequestContext) {
    this.request = request;
    this.gatewayURL = awsGatewayRoot();
    this.elasticNode = process.env.ELASTIC_SEARCH_URL ?? "";

    if (!this.elasticNode) {
      throw new Error("ELASTIC_SEARCH_URL environment variable is not set");
    }
  }

  private async search<T>(
    index: string,
    body: ElasticSearchQueryBody,
    size = 1,
  ): Promise<T> {
    const response = await this.request.post(
      `${this.gatewayURL}/aws/v1/query/elastic`,
      {
        headers: { "Content-Type": "application/json" },
        data: {
          node: this.elasticNode,
          queryToFilter: {
            index,
            method: "GET",
            body,
            size: String(size),
          },
        },
      },
    );

    if (!response.ok()) {
      const errorBody = await response.text();
      throw new Error(`Elasticsearch query failed ${response.status()}: ${errorBody}`);
    }

    return (await response.json()) as T;
  }

  async searchIndex<T>(
    index: string,
    body: ElasticSearchQueryBody,
    size = 1,
  ): Promise<T> {
    return this.search<T>(index, body, size);
  }
}
