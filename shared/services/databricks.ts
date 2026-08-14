import { type APIRequestContext } from "@playwright/test";
import dayjs from "dayjs";

enum DatabricksEnvironments {
  DEV = "https://en-digexp-databricks-dev.cloud.databricks.com",
  TEST = "https://en-digexp-databricks-test.cloud.databricks.com",
}

enum DatabricksEndpoints {
  START_CLUSTER = "/api/2.0/clusters/start",
  STATUS_CLUSTER = "/api/2.0/clusters/get",
  CREATE_CONTEXT = "/api/1.2/contexts/create",
  EXECUTE_COMMAND = "/api/1.2/commands/execute",
  STATUS_COMMAND = "/api/1.2/commands/status",
}

type ClusterStatus = "TERMINATED" | "PENDING" | "RUNNING" | "ERROR";
type CommandStatus = "RUNNING" | "Finished" | "Error" | "Cancelled";

interface ClusterStatusResponse {
  state: ClusterStatus;
}

interface CommandResponse {
  id: string;
}

interface CommandResultsTable {
  resultType: "table";
  schema: { name: string; type: string }[];
  data: unknown[][];
}

interface CommandResultsText {
  resultType: "text";
  data: string;
}

type CommandResults = CommandResultsTable | CommandResultsText;

interface CommandStatusResponse {
  status: CommandStatus;
  results: CommandResults;
}

function getBaseUrl(): string {
  const env = (process.env.DATABRICKS_ENV ?? "TEST").toUpperCase();
  const url = DatabricksEnvironments[env as keyof typeof DatabricksEnvironments];
  if (!url) {
    throw new Error(
      `Unknown DATABRICKS_ENV="${env}". Must be one of: ${Object.keys(DatabricksEnvironments).join(", ")}`,
    );
  }
  return url;
}

function getToken(): string {
  const token = process.env.DATABRICKS_CLUSTER_TOKEN;
  if (!token) {
    throw new Error(
      "DATABRICKS_CLUSTER_TOKEN is not set.\n" +
      "Add it to api/configs/.env:\n" +
      "  DATABRICKS_CLUSTER_TOKEN=dapi<your-token>\n" +
      "Generate a token at: https://en-digexp-databricks-test.cloud.databricks.com/#setting/account",
    );
  }
  return token;
}

function getClusterId(): string {
  const id = process.env.DATABRICKS_CLUSTER_ID;
  if (!id) {
    throw new Error(
      "DATABRICKS_CLUSTER_ID is not set.\n" +
      "Add it to api/configs/.env:\n" +
      "  DATABRICKS_CLUSTER_ID=<your-cluster-id>\n" +
      "Find the cluster ID in the Databricks workspace under Compute.",
    );
  }
  return id;
}

async function databricksRequest<T>(
  request: APIRequestContext,
  method: "GET" | "POST",
  endpoint: string,
  options: { data?: Record<string, unknown>; params?: Record<string, string> } = {},
): Promise<T> {
  const url = new URL(`${getBaseUrl()}${endpoint}`);
  if (options.params) {
    for (const [k, v] of Object.entries(options.params)) {
      url.searchParams.set(k, v);
    }
  }

  const response = await request[method === "POST" ? "post" : "get"](url.toString(), {
    headers: { Authorization: `Bearer ${getToken()}` },
    data: options.data,
    failOnStatusCode: false,
  });

  if (!response.ok()) {
    throw new Error(
      `Databricks ${method} ${endpoint} failed with status ${response.status()}: ${await response.text()}`,
    );
  }

  return response.json() as Promise<T>;
}

async function getClusterStatus(request: APIRequestContext): Promise<ClusterStatus> {
  const body = await databricksRequest<ClusterStatusResponse>(
    request,
    "GET",
    DatabricksEndpoints.STATUS_CLUSTER,
    { params: { cluster_id: getClusterId() } },
  );
  return body.state;
}

async function waitForCluster(
  request: APIRequestContext,
  intervalMs = 10_000,
  timeoutMs = 360_000,
): Promise<void> {
  const deadline = dayjs().valueOf() + timeoutMs;
  while (dayjs().valueOf() < deadline) {
    const state = await getClusterStatus(request);
    if (state === "RUNNING") return;
    if (state === "ERROR") throw new Error("Databricks cluster entered ERROR state");
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  throw new Error(`Databricks cluster did not reach RUNNING state within ${timeoutMs}ms`);
}

export async function startCluster(request: APIRequestContext): Promise<void> {
  const state = await getClusterStatus(request);
  if (state === "TERMINATED") {
    await databricksRequest(request, "POST", DatabricksEndpoints.START_CLUSTER, {
      data: { cluster_id: getClusterId() },
    });
  }
  await waitForCluster(request);
}

export async function createContext(
  request: APIRequestContext,
  language: string,
): Promise<string> {
  const body = await databricksRequest<{ id: string }>(
    request,
    "POST",
    DatabricksEndpoints.CREATE_CONTEXT,
    { data: { language, clusterId: getClusterId() } },
  );
  return body.id;
}

async function waitForCommand(
  request: APIRequestContext,
  contextId: string,
  commandId: string,
  intervalMs = 2_000,
  timeoutMs = 120_000,
): Promise<CommandStatusResponse> {
  const deadline = dayjs().valueOf() + timeoutMs;
  while (dayjs().valueOf() < deadline) {
    const status = await databricksRequest<CommandStatusResponse>(
      request,
      "GET",
      DatabricksEndpoints.STATUS_COMMAND,
      {
        params: {
          clusterId: getClusterId(),
          contextId,
          commandId,
        },
      },
    );
    if (status.status === "Finished") return status;
    if (status.status === "Error" || status.status === "Cancelled") {
      throw new Error(`Databricks command ${status.status}: ${JSON.stringify(status.results)}`);
    }
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  throw new Error(`Databricks command did not finish within ${timeoutMs}ms`);
}

export async function executeCommand(
  request: APIRequestContext,
  contextId: string,
  language: string,
  command: string,
): Promise<CommandStatusResponse["results"]> {
  const response = await databricksRequest<CommandResponse>(
    request,
    "POST",
    DatabricksEndpoints.EXECUTE_COMMAND,
    {
      data: {
        language,
        clusterId: getClusterId(),
        contextId,
        command,
      },
    },
  );

  const finalStatus = await waitForCommand(request, contextId, response.id);
  return finalStatus.results;
}

function tableResultsToObjects<T>(results: CommandResults): T[] {
  if (results.resultType !== "table") {
    throw new Error(
      `Expected resultType "table" but got "${results.resultType}": ${JSON.stringify(results)}`,
    );
  }
  const columns = results.schema.map((col) => col.name);
  return results.data.map((row) => {
    const obj: Record<string, unknown> = {};
    columns.forEach((col, i) => {
      obj[col] = row[i];
    });
    return obj as T;
  });
}

/**
 * Run a query against Databricks and return results as typed row objects.
 *
 * SQL is executed natively (no Scala wrapping needed).
 * Pass `contextId` to reuse an existing execution context instead of creating a new one.
 */
export async function getDataFromDatabricks<T = Record<string, unknown>>(
  request: APIRequestContext,
  language: string,
  command: string,
  contextId?: string,
): Promise<T[]> {
  await startCluster(request);

  const ctx = contextId ?? (await createContext(request, language));
  const results = await executeCommand(request, ctx, language, command);
  return tableResultsToObjects<T>(results);
}
