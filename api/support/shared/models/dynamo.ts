export interface DynamoQuery {
  env: string;
  tableName: string;
  keyConditionExpression?: string;
  filterExpression?: string;
  expressionAttributeNames?: Record<string, string>;
  expressionAttributeValues?: Record<string, unknown>;
  indexName?: string;
}

export interface DynamoQueryResponse<TItem> {
  data: {
    Items: TItem[];
    Count?: number;
    ScannedCount?: number;
  };
  metadata?: unknown;
}
