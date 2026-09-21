/* eslint-disable no-console */
import { FullConfig } from "@playwright/test";
import dayjs from "dayjs";
import { clearAuthStateCache } from "../domain/auth/auth0-login";

async function waitForBrowserStackBuild(): Promise<void> {
  const username = process.env.BROWSERSTACK_USERNAME;
  const accessKey = process.env.BROWSERSTACK_ACCESS_KEY;
  const buildName = process.env.BROWSERSTACK_BUILD;

  if (!username || !accessKey || !buildName) return;

  const auth = Buffer.from(`${username}:${accessKey}`).toString("base64");
  const headers = { Authorization: `Basic ${auth}`, "Content-Type": "application/json" };

  try {
    const buildsRes = await fetch("https://api.browserstack.com/automate/builds.json?limit=10", { headers });
    const builds = (await buildsRes.json()) as { automation_build: { name: string; hashed_id: string } }[];
    const build = builds.find((b) => b.automation_build.name === buildName);

    if (!build) {
      console.log(`BrowserStack teardown: build "${buildName}" not found, skipping.`);
      return;
    }

    const buildId = build.automation_build.hashed_id;
    process.env.BROWSERSTACK_BUILD_URL = `https://automate.browserstack.com/builds/${buildId}`;
    console.log(`BrowserStack build URL: ${process.env.BROWSERSTACK_BUILD_URL}`);

    // Poll until all sessions leave "running" state (max 90 s)
    const deadline = dayjs().valueOf() + 90_000;
    while (dayjs().valueOf() < deadline) {
      const sessionsRes = await fetch(
        `https://api.browserstack.com/automate/builds/${buildId}/sessions.json`,
        { headers },
      );
      const sessions = (await sessionsRes.json()) as { automation_session: { status: string } }[];
      const running = sessions.filter((s) => s.automation_session.status === "running");

      if (running.length === 0) {
        console.log("BrowserStack teardown: all sessions complete.");
        break;
      }

      console.log(`BrowserStack teardown: ${running.length} session(s) still running, waiting...`);
      await new Promise<void>((resolve) => setTimeout(resolve, 5_000));
    }
  } catch (err) {
    console.warn("BrowserStack teardown: error while waiting for build:", err);
  }
}

async function globalTeardown(_config: FullConfig) {
  const testResults = process.env.PLAYWRIGHT_TEST_RESULTS;
  if (testResults) {
    // Process test results if needed
  }

  // Auto-open HTML report is disabled to prevent duplicate reports
  // Use 'yarn playwright show-report' to open manually

  // Clean up persisted auth state files so stale sessions don't leak
  // between independent test runs. Set KEEP_AUTH_STATE=true to preserve
  // them (useful when iterating locally on a single spec).
  if (process.env.KEEP_AUTH_STATE !== "true") {
    clearAuthStateCache();
  }

  if (process.env.IS_BROWSERSTACK === "true") {
    await waitForBrowserStackBuild();
  }
}

export default globalTeardown;
