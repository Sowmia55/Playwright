import * as dotenv from "dotenv";
import * as path from "path";
import { createConfig } from "../../playwright.factory";
import { applyPbcEnvAliases } from "../support/setup/pbc-env-aliases";

const environment = process.env.TEST_ENV || "sit";

// Resolve env files using both __dirname (terminal) and process.cwd() (VS Code extension)
const configDir = path.resolve(process.cwd(), "api/configs");

dotenv.config({ path: path.resolve(process.cwd(), ".env") });
dotenv.config({ path: path.resolve(process.cwd(), "../../.env") });
dotenv.config({ path: path.resolve(configDir, ".env") });
dotenv.config({ path: path.resolve(configDir, `.env.${environment}`) });
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config({ path: path.resolve(__dirname, ".env") });
dotenv.config({ path: path.resolve(__dirname, `.env.${environment}`) });

// Local-only secrets (Mailosaur, AUTH0_REGISTRATION_CLIENT_SECRET, ...) - see .gitignore
dotenv.config({ path: path.resolve(configDir, "../../.env.local"), override: true });
dotenv.config({ path: path.resolve(configDir, `.env.${environment}.local`), override: true });

applyPbcEnvAliases();

export default createConfig({
  testDir: "../../api/tests",
  testMatch: ["**/*.spec.ts"],
  testIgnore: ["**/manual/**"],
  globalSetup: require.resolve("../../api/support/setup/global-setup.ts"),
  globalTeardown: require.resolve("../../api/support/setup/global-teardown.ts"),
  projects: [{ name: "api", use: {} }],
  workers: process.env.CI ? 5 : 1,
  use: { headless: true, ignoreHTTPSErrors: true },
});
