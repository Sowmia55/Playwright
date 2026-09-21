/* eslint-disable no-console */
import { chromium, FullConfig } from "@playwright/test";
import { setCredentials, setOfflineCredentials } from "@evinced/js-playwright-sdk";
import { ensureUiTestEnvLoaded } from "./load-ui-env";

async function configureEvincedCredentials(): Promise<void> {
  const serviceId = process.env.EVINCED_SERVICE_ID?.trim();
  if (!serviceId) {
    return;
  }

  const offlineToken = process.env.EVINCED_AUTH_TOKEN?.trim();
  if (offlineToken) {
    setOfflineCredentials({ serviceId, token: offlineToken });
    console.log("Evinced offline credentials configured.");
    return;
  }

  const apiKey = process.env.EVINCED_API_KEY?.trim();
  if (apiKey) {
    await setCredentials({ serviceId, secret: apiKey });
    console.log("Evinced online credentials configured.");
  }
}

async function globalSetup(config: FullConfig) {
  ensureUiTestEnvLoaded();

  // Drop placeholder corporate CA paths that break TLS and leave SPAs blank on SIT.
  const extraCertsPath = process.env.NODE_EXTRA_CA_CERTS;
  if (
    extraCertsPath &&
    (extraCertsPath.includes("/path/to/") || extraCertsPath.includes("company-root-ca.pe"))
  ) {
    delete process.env.NODE_EXTRA_CA_CERTS;
  }
  await configureEvincedCredentials();

  // Log worker configuration
  console.log("\n=== Playwright UI Configuration ===");
  console.log(`Workers: ${config.workers}`);
  console.log(`CI Mode: ${process.env.CI ? "true" : "false"}`);
  console.log(`Environment: ${process.env.NODE_ENV || "not set"}`);
  console.log("Auth state dir: ui/.auth/");
  console.log("==============================================\n");

  if (process.env.PREWARM_BROWSER === "true") {
    const browser = await chromium.launch();
    await browser.close();
  }
}

export default globalSetup;
