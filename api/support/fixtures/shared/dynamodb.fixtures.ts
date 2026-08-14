import { APIRequestContext } from "@playwright/test";
import { DynamoDBUtil } from "../../shared/utils/dynamodb-util";

export type SharedDynamoFixtures = {
  getDynamoDBUtil: () => DynamoDBUtil;
};

export const sharedDynamoFixtures = {
  getDynamoDBUtil: async (
    { request }: { request: APIRequestContext },
    use: (value: () => DynamoDBUtil) => Promise<void>,
  ) => {
    await use(() => new DynamoDBUtil(request));
  },
};
