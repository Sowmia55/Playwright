import * as dotenv from "dotenv";
import * as fs from "fs";
import * as path from "path";
import { applyPbcEnvAliases } from "../../../api/support/setup/pbc-env-aliases";

let uiTestEnvLoaded = false;

/** Playwright UI / VS Code may use a cwd other than the repo root - resolve from this module too. */
export function getAutomationProjectRoot(): string {
  const fromModule = path.resolve(__dirname, "../../../");
  const fromCwd = process.cwd();
  for (const root of [fromModule, fromCwd]) {
    if (fs.existsSync(path.join(root, "ui/configs/.env"))) {
      return root;
    }
  }
  return fromModule;
}

/**
 * Loads UI + API env files and applies PBC aliases (Auth0 registration M2M secrets).
 * Idempotent - safe from global setup, IAM fixtures, and auth helpers in workers.
 *
 * Kept out of `playwright.ui.config.ts` so the config matches the original UI-only dotenv block.
 */
export function ensureUiTestEnvLoaded(): void {
  if (uiTestEnvLoaded) {
    return;
  }
  uiTestEnvLoaded = true;

  const environment = process.env.TEST_ENV || "sit";
  const projectRoot = getAutomationProjectRoot();
  const uiConfigDir = path.join(projectRoot, "ui/configs");
  const apiConfigDir = path.join(projectRoot, "api/configs");

  dotenv.config({ path: path.join(projectRoot, ".env") });
  dotenv.config({ path: path.join(uiConfigDir, ".env") });
  dotenv.config({ path: path.join(uiConfigDir, `.env.${environment}`) });
  dotenv.config({ path: path.join(apiConfigDir, ".env") });
  dotenv.config({ path: path.join(apiConfigDir, `.env.${environment}`) });
  dotenv.config({ path: path.join(projectRoot, ".env.local"), override: true });
  dotenv.config({
    path: path.join(uiConfigDir, `.env.${environment}.local`),
    override: true,
  });
  dotenv.config({
    path: path.join(apiConfigDir, `.env.${environment}.local`),
    override: true,
  });

  applyPbcEnvAliases();
}
