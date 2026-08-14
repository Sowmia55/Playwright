import { defineConfig, devices, PlaywrightTestConfig, type ReporterDescription } from "@playwright/test";
import * as dotenv from "dotenv";
import * as path from "path";
import { getLTProjects } from "./shared/services/testmu-setup";

dotenv.config({ path: path.resolve(__dirname, ".env") });

type CreateConfigOptions = {
  testDir?: string;
  testMatch?: string[];
  testIgnore?: string[];
  globalSetup?: string;
  globalTeardown?: string;
  projects?: PlaywrightTestConfig["projects"];
  workers?: number;
  use?: PlaywrightTestConfig["use"];
};

export function createConfig({
  testDir,
  testMatch,
  testIgnore,
  globalSetup,
  globalTeardown,
  projects,
  workers,
  use: customUse,
}: CreateConfigOptions): PlaywrightTestConfig {
  const enableEvinced = process.env.EV_SWITCH_ON === "true";
  const autoOpenReport = process.env.AUTO_OPEN_REPORT !== "false";
  const ltEnabled = process.env.LT_ENABLED === "true" && !!process.env.LT_USERNAME && !!process.env.LT_ACCESS_KEY;
  const ltCrossBrowser = process.env.LT_ENABLE_CROSS_BROWSER_PARALLEL === "true";
  const enableAiAnalysis = process.env.ENABLE_AI_ANALYSIS === "true";
  const aiAnalysisReporter: ReporterDescription[] = enableAiAnalysis
    ? [[path.resolve(__dirname, "./shared/reporters/ai-analysis-json-reporter.ts")]]
    : [];

  const localProjects = [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ];

  let defaultProjects;
  if (!ltEnabled) {
    defaultProjects = localProjects;
  } else if (ltCrossBrowser) {
    defaultProjects = getLTProjects([
      { browser: "Chrome", version: "latest", platform: "Windows 11" },
      { browser: "MicrosoftEdge", version: "latest", platform: "Windows 11" },
      { browser: "pw-firefox", version: "latest", platform: "macOS Ventura" },
    ]);
  } else {
    defaultProjects = getLTProjects();
  }

  const baseURL = testDir?.includes("/ui/")
    ? process.env.UI_BASE_URL
    : process.env.BASE_URL;

  const allureReporter: ReporterDescription = [
    "allure-playwright",
    { detail: true, outputFolder: "allure-results", suiteTitle: false },
  ];

  let reporter: PlaywrightTestConfig["reporter"];
  if (enableEvinced) {
    reporter = [
      ["line"],
      [path.resolve(__dirname, "./node_modules/@evinced/js-playwright-sdk/dist/reporter/evincedReporter.js")],
      allureReporter,
      ...aiAnalysisReporter,
      [path.resolve(__dirname, "./shared/reporters/json-results-reporter.ts")],
    ] as unknown as PlaywrightTestConfig["reporter"];
  } else if (process.env.CI) {
    reporter = [
      ["html", { open: "never" }],
      allureReporter,
      ...aiAnalysisReporter,
      [path.resolve(__dirname, "./shared/reporters/json-results-reporter.ts")],
    ];
  } else {
    const htmlConfig: ReporterDescription = autoOpenReport
      ? ["html"]
      : ["html", { open: "never" }];
    reporter = [
      ["line"],
      htmlConfig,
      allureReporter,
      ...aiAnalysisReporter,
      [path.resolve(__dirname, "./shared/reporters/json-results-reporter.ts")],
    ] as unknown as PlaywrightTestConfig["reporter"];
  }

  return defineConfig({
    ...(testDir && { testDir }),
    ...(testMatch && { testMatch }),
    ...(testIgnore && { testIgnore }),
    ...(globalSetup && { globalSetup }),
    ...(globalTeardown && { globalTeardown }),
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: parseInt(process.env.PLAYWRIGHT_RETRIES || "0"),
    workers: workers ?? (process.env.CI ? 1 : undefined),
    maxFailures: 0,
    timeout: 60000,
    expect: {
      timeout: 5000,
    },
    reporter,
    use: {
      baseURL,
      trace: "on-first-retry",
      screenshot: "only-on-failure",
      video: (() => {
        if (process.env.PW_VIDEO === "on") return "on";
        if (process.env.CI) return "retain-on-failure";
        return "off";
      })(),
      actionTimeout: parseInt(process.env.TIMEOUT || "60000"),
      navigationTimeout: parseInt(process.env.TIMEOUT || "60000"),
      headless: process.env.HEADLESS !== "false",
      testIdAttribute: "data-test-id",
      ...customUse,
    },
    projects: projects ?? defaultProjects,
  });
}

export default createConfig({
  globalSetup: undefined,
  globalTeardown: undefined,
});
