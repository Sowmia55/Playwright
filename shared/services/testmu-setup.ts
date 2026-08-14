/**
 * TestMu AI / LambdaTest cloud setup for Playwright.
 *
 * ## Quick start
 *
 * 1. Set LT_ENABLED=true in your .env (or CI environment).
 * 2. In your playwright config, swap the `projects` array with `getLTProjects()`:
 *
 *    import { getLTProjects } from "./shared/services/testmu-setup";
 *
 *    projects: process.env.LT_ENABLED === "true"
 *      ? getLTProjects()
 *      : [{ name: "chromium", use: { headless: false } }],
 *
 * 3. In your tests, import `test` from this file instead of @playwright/test:
 *
 *    import test from "@shared/services/testmu-setup";
 *
 * When LT_ENABLED is false (or unset) the fixture behaves exactly like the
 * standard Playwright `test` - no cloud overhead.
 *
 * ## Multi-browser / multi-platform parallel runs
 *
 * Set LT_BROWSERS to a JSON array. Each entry becomes a separate Playwright
 * project and runs in parallel on the LambdaTest grid:
 *
 * LT_BROWSERS='[
 *   {"browser": "Chrome", "version": "latest", "platform": "Windows 11"},
 *   {"browser": "MicrosoftEdge", "version": "Latest", "platform": "Windows 11"},
 *   {"browser": "pw-firefox", "version": "Latest", "platform": "macOS Ventura"}
 * ]'
 *
 * Supported browsers : Chrome, MicrosoftEdge, pw-chromium, pw-firefox, pw-webkit
 * Platform examples  : Windows 11, Windows 10, macOS Ventura, macOS Sonoma
 *
 * ## Environment variables
 *
 *   LT_ENABLED    - Master switch. "true" routes tests to the cloud.
 *   LT_USERNAME   - TestMu / LambdaTest username
 *   LT_ACCESS_KEY  - TestMu / LambdaTest access key
 *   LT_BUILD      - Build Label shown in the dashboard
 *   LT_BROWSERS   - JSON array of { browser, version, platform } objects
 *
 * Note: LT_TUNNEL is not needed when running on HyperExecute - tests run
 * directly on LambdaTest infrastructure which has full internet access.
 */

import * as base from "@playwright/test";
import dayjs from "dayjs";
import path from "path";
import { chromium } from "playwright";

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

export interface LTBrowserConfig {
  /** Browser name: Chrome | MicrosoftEdge | pw-chromium | pw-firefox | pw-webkit */
  browser: string;
  /** Browser version, e.g. "Latest" or "120" */
  version: string;
  /** OS platform, e.g. "Windows 10", "macOS Ventura" */
  platform: string;
}

//
// Helpers
// -----------------------------------------------------------------------------

const bool = (value: string | undefined, fallback: boolean): boolean => {
  if (value === undefined) return fallback;
  return value.toLowerCase() === "true";
};

const getErrorMessage = (obj: unknown, keys: string[]): string | undefined =>
  keys.reduce<unknown>(
    (acc, key) => (acc && typeof acc === "object" ? (acc as Record<string, unknown>)[key] : undefined),
    obj,
  ) as string | undefined;

/** Returns true when LT_ENABLED is set to "true". Throws if credentials are missing. */
const isLTEnabled = (): boolean => {
  const enabled = bool(process.env.LT_ENABLED, false);
  if (enabled) {
    const missing: string[] = [];
    if (!process.env.LT_USERNAME) missing.push("LT_USERNAME");
    if (!process.env.LT_ACCESS_KEY) missing.push("LT_ACCESS_KEY");
    if (missing.length) {
      throw new Error(
        `[testmu] LT_ENABLED=true but the following required env vars are not set: ${missing.join(", ")}.\nSet them in `
      );
    }
  }
  return enabled;
};

// ----------------------------------------------------------------------------
// Capabilities builder
// Network capture, video recording, and console logs are always enabled -
// they can be viewed in the TestMu AI dashboard after a cloud run.
// ----------------------------------------------------------------------------

const buildCapabilities = (browser = "Chrome", version = "latest", platform = "Windows 11") => ({
  browserName: browser,
  browserVersion: version,
  "LT:Options": {
    platform,
    build: `${process.env.LT_BUILD ?? "Playwright Cloud Build"} - ${dayjs().format("YYYY-MM-DD HH:mm")}`,
    name: "Playwright Test",
    user: process.env.LT_USERNAME,
    accessKey: process.env.LT_ACCESS_KEY,
    network: true,
    video: true,
    console: true,
  },
});

// -------------------------------------------------------------------------------------------------
// getLTProjects - generate Playwright project definitions for cloud runs
// -------------------------------------------------------------------------------------------------

/**
 * Returns an array of Playwright project definitions for LambdaTest cloud runs.
 *
 * Priority:
 *   1. Explicit `browsers` argument passed to this function
 *   2. LT_BROWSERS env var (JSON array)
 *   3. Single default: Chrome / Latest / Windows 11
 *
 * Use in ui/configs/playwright.ui.config.ts:
 *
 *   projects: process.env.LT_ENABLED === "true"
 *     ? getLTProjects()
 *     : [{ name: "chromium", use: { headless: false } }],
 */
export const getLTProjects = (browsers?: LTBrowserConfig[]) => {
  // Validate credentials immediately so the config fails loudly, not mid-run
  isLTEnabled();

  let configs: LTBrowserConfig[] = browsers ?? [];

  if (!configs.length && process.env.LT_BROWSERS) {
    try {
      configs = JSON.parse(process.env.LT_BROWSERS);
    } catch {
      // eslint-disable-next-line no-console -- config fallback notice
      console.warn("[testmu] LT_BROWSERS is not valid JSON falling back to default browser.");
    }
  }

  if (!configs.length) {
    configs = [{ browser: "Chrome", version: "latest", platform: "Windows 11" }];
  }

  return configs.map(({ browser, version, platform }) => ({
    // Project name encodes the target: the fixture reads it back at runtime.

// -------------------------------------------------------------------------------------------------
// Extended test fixture
// -------------------------------------------------------------------------------------------------

const test = base.test.extend<{ page: base.Page }>({
  page: async ({ page }, use, testInfo) => {
    if (!isLTEnabled()) {
      // LT_ENABLED is false - behave exactly like standard Playwright
      await use(page);
      return;
    }

    // Parse browser / version / platform from the project name
    // (set via getLTProjects(), format: "Browser:version:platform")
    const [browser = "Chrome", version = "latest", ...platformParts] = testInfo.project.name.split(":");
    const platform = platformParts.join(":") || "Windows 11";
    const fileName = testInfo.file.split(path.sep).pop() ?? "";

    const capabilities = buildCapabilities(browser, version, platform);
    capabilities["LT:Options"].name = `${testInfo.title} - ${fileName}`;

    const browser_ = await chromium.connect({
      wsEndpoint: `wss://cdp.lambdatest.com/playwright?capabilities=${encodeURIComponent(
        JSON.stringify(capabilities)
      )}`,
    });

    const ltPage = await browser_.newPage(testInfo.project.use);
    await use(ltPage);

    // Report pass / fail status back to the TestMu AI dashboard
    const testStatus = {
      action: "setTestStatus",
      arguments: {
        status: testInfo.status,
        remark: getErrorMessage(testInfo, ["error", "message"]),
      },
    };
    await ltPage.evaluate(() => {}, `lambdatest_action: ${JSON.stringify(testStatus)}`);

    await ltPage.close();
    await browser_.close();
  },
});

export default test;
export { test };
