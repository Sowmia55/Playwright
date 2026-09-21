import { Page, Route } from "@playwright/test";
import {
  APIEndpoints,
  ApiEndpoint,
  DeepLink,
  DeepLinkInterceptMap,
} from "../shared/constants/generic.constants";
import {
  captureInterceptedResponse,
  getLatestInterceptedResponse,
} from "./api-response-store";
import { withCacheDisabled } from "./cache-bypass";

export type NavigateOptions = {
  mocks?: Map<ApiEndpoint | string, unknown>;
  excludeSubstrings?: string[];
  skipInterceptCompletionWait?: boolean;
  waitForPath?: string;
};

function endpointMatches(url: string, endpoint: string, excludeSubstrings: string[]): boolean {
  if (!url.includes(endpoint)) {
    return false;
  }
  return !excludeSubstrings.some((fragment) => url.includes(fragment));
}

function installInterceptHandlers(
  page: Page,
  endpoints: ApiEndpoint[],
  options: NavigateOptions,
): void {
  const excludeSubstrings = options.excludeSubstrings ?? [];
  const mocks = options.mocks ?? new Map<string, unknown>();

  for (const endpoint of endpoints) {
    const mockBody = mocks.get(endpoint);

    page.route(`**${endpoint}**`, async (route: Route) => {
      const requestUrl = route.request().url();
      if (!endpointMatches(requestUrl, endpoint, excludeSubstrings)) {
        await route.continue();
        return;
      }

      if (mockBody !== undefined) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(mockBody),
        });
        captureInterceptedResponse(endpoint, mockBody);
        return;
      }

      const response = await route.fetch();
      let body: unknown;
      try {
        body = await response.json();
      } catch {
        body = await response.text();
      }
      captureInterceptedResponse(endpoint, body);
      await route.fulfill({ response });
    });
  }
}

async function waitForInterceptedResponses(
  endpoints: ApiEndpoint[],
  timeoutMs = 30_000,
): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const pending = endpoints.filter((endpoint) => getLatestInterceptedResponse(endpoint) === undefined);
    if (pending.length === 0) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
}

/**
 * Central navigation orchestrator — installs intercepts/mocks, navigates, captures API JSON.
 */
export async function navigate(page: Page, deepLink: DeepLink, options: NavigateOptions = {}): Promise<void> {
  const intercepts = DeepLinkInterceptMap[deepLink] ?? [];
  const baseURL = process.env.UI_BASE_URL;

  if (!baseURL) {
    throw new Error("UI_BASE_URL is required for navigate()");
  }

  await withCacheDisabled(page, async () => {
    if (intercepts.length > 0) {
      installInterceptHandlers(page, intercepts, options);
    }

    const targetPath = options.waitForPath ?? deepLink;
    await page.goto(`${baseURL}${targetPath}`);

    if (intercepts.length > 0 && !options.skipInterceptCompletionWait) {
      await waitForInterceptedResponses(intercepts);
    }
  });
}

export {
  captureInterceptedResponse,
  getLatestInterceptedResponse,
  getInterceptedResponses,
  clearInterceptedResponses,
  ApiResponseStore,
} from "./api-response-store";
export { APIEndpoints, DeepLinks } from "../shared/constants/generic.constants";
