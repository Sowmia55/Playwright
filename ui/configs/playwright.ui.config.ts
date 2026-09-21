import * as dotenv from "dotenv";
import * as path from "path";
import { createConfig } from "../../playwright.config";

const environment = process.env.TEST_ENV || "sit";
// Resolve env files using both __dirname (terminal) and process.cwd() (VS Code extension)
const configDir = path.resolve(process.cwd(), "ui/configs");
dotenv.config({ path: path.resolve(process.cwd(), ".env") });
dotenv.config({ path: path.resolve(configDir, ".env") });
dotenv.config({ path: path.resolve(configDir, `.env.${environment}`), override: true });
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config({ path: path.resolve(__dirname, ".env") });
dotenv.config({ path: path.resolve(__dirname, `.env.${environment}`), override: true });

function getWorkers() {
    if (process.env.TEST_ENV === "demo") return 1;
    if (process.env.CI) return 5;
    if (process.env.LT_ENABLED === "true") return undefined;
    return 1;
}

export default createConfig({
    testDir: "../../ui/tests",
    testMatch: ["**/*.spec.ts"],
    globalSetup: require.resolve("../../ui/support/setup/global-setup.ts"),
    globalTeardown: require.resolve("../../ui/support/setup/global-teardown.ts"),
    workers: getWorkers(),
    use: { ignoreHTTPSErrors: true },
});
