/**
 * Dispatcher config for VS Code Playwright extension.
 * Auto-detects test type (api/ui) from the spec path in process.argv.
 * Falls back to TEST_TYPE env var, then defaults to "api".
 * UI tests run headed by default; override with HEADLESS=true.
 */
function detectTestType(): string {
  const argv = process.argv.join(" ");
  if (argv.includes("ui/tests") || argv.includes("ui\\tests")) return "ui";
  if (argv.includes("api/tests") || argv.includes("api\\tests")) return "api";
  return process.env.TEST_TYPE || "api";
}

const testType = detectTestType();

const config =
  testType === "ui"
    ? require("./ui/configs/playwright.ui.config").default
    : require("./api/configs/playwright.api.config").default;

export default config;
