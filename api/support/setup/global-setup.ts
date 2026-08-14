/* eslint-disable no-console */
import { chromium, FullConfig } from "@playwright/test";
import path from "path";
import { config as loadEnv } from "dotenv";

async function globalSetup(config: FullConfig) {
  const envName = process.env.TEST_ENV || process.env.NODE_ENV || "sit";
  const envFile = path.resolve(process.cwd(), `api/configs/.env.${envName}`);
  loadEnv({ path: envFile });

  // Some Local/dev shells inject a placeholder cert path such as
  // `/path/to/company-root-ca.pem`, which causes noisy warnings on every
  // network call. If the configured path doesn't exist, unset it.
  const extraCertsPath = process.env.NODE_EXTRA_CA_CERTS;
  if (
    extraCertsPath &&
    (extraCertsPath.includes("/path/to/") || extraCertsPath.includes("company-root-ca.pem"))
  ) {
    process.env.NODE_EXTRA_CA_CERTS = "";
  }

  // Log worker configuration
  console.log("\n=== Playwright Configuration ===");
  console.log(`Workers: ${config.workers}`);
  console.log(`CI Mode: ${process.env.CI ? "true" : "false"}`);
  console.log(`Environment: ${process.env.TEST_ENV || process.env.NODE_ENV || "sit"}`);
  console.log("================================\n");

  if (process.env.PREWARM_BROWSER === "true") {
    const browser = await chromium.launch();
    await browser.close();
  }
}

export default globalSetup;
