#!/usr/bin/env node

const { execSync } = require("child_process");
const inquirer = require("inquirer");

// --- helpers

function runCommand(cmd) {
  console.log(`\nRunning: ${cmd}\n`);
  try {
    execSync(cmd, { stdio: "inherit" });
  } catch {
    process.exit(1);
  }
}

// --- API / UI (Playwright)

async function runPlaywright(type) {
  const { env } = await inquirer.prompt([{
    type: "list",
    name: "env",
    message: "Environment?",
    choices: type === "api" ? ["sit", "dev"] : ["sit", "dev", "reg"],
  }]);

  const { testPath } = await inquirer.prompt([{
    type: "input",
    name: "testPath",
    message: "Test path?",
    default: type === "api" ? "api/tests" : "ui/tests",
  }]);

  const { grep } = await inquirer.prompt([{
    type: "input",
    name: "grep",
    message: "Grep filter? (Enter to run all):",
  }]);

  let browser = "chromium";
  let headed = true;
  let trace = "on";

  if (type === "ui") {
    const uiOptions = await inquirer.prompt([
      {
        type: "list",
        name: "browser",
        message: "Browser?",
        choices: ["chromium", "firefox", "webkit"],
        default: "chromium",
      },
      {
        type: "list",
        name: "mode",
        message: "Mode?",
        choices: ["headed", "headless"],
        default: "headed",
      },
      {
        type: "list",
        name: "trace",
        message: "Trace?",
        choices: ["on", "off", "retain-on-failure"],
        default: "on",
      },
    ]);
    browser = uiOptions.browser;
    headed = uiOptions.mode === "headed";
    trace = uiOptions.trace;
  }

  const { workers } = await inquirer.prompt([{
    type: "input",
    name: "workers",
    message: "Parallel worker count? (Enter to skip):",
  }]);

  const config =
    type === "api"
      ? "api/configs/playwright.api.config.ts"
      : "ui/configs/playwright.ui.config.ts";

  let cmd = `cross-env TEST_ENV=${env} playwright test --config=${config} --trace ${trace}`;
  if (type === "ui") {
    cmd += ` --project=${browser}`;
    if (headed) cmd += " --headed";
  }
  if (testPath.trim()) cmd += ` ${testPath.trim()}`;
  if (grep.trim()) cmd += ` --grep "${grep.trim()}"`;
  if (workers.trim()) cmd += ` --workers=${workers.trim()}`;
  runCommand(cmd);
}

// --- Mobile (WebdriverIO + Appium)

async function runMobile() {
  const { target } = await inquirer.prompt([{
    type: "list",
    name: "target",
    message: "Run where?",
    choices: [
      { name: "BrowserStack / LambdaTest (remote - requires credentials)", value: "remote" },
      { name: "Local Appium (requires Appium 3 running on localhost:4723)", value: "local" },
    ],
  }]);

  const { platform } = await inquirer.prompt([{
    type: "list",
    name: "platform",
    message: "Platform?",
    choices: [
      { name: "iOS (iPhone 17 Pro Max, iOS 26 by default)", value: "iOS" },
      { name: "Android (Google Pixel 10 Pro, Android 16 by default)", value: "Android" },
    ],
  }]);

  let mobileEnv = "reg";
  let appOverride = "";

  if (target === "remote") {
    const envAnswer = await inquirer.prompt([{
      type: "list",
      name: "mobileEnv",
      message: "Build type?",
      choices: [
        { name: "reg — Regression (latest stable, default)", value: "reg" },
        { name: "int — Integrated (CI / nightly build)", value: "int" },
        { name: "review — PR / review build", value: "review" },
      ],
    }]);
    mobileEnv = envAnswer.mobileEnv;
  }

  const resolvedApp = platform === "iOS"
    ? `digitalqe/myCigna-Mobile-${capitalize(mobileEnv)}-iOS-latest`

  if (target === "remote") {
    const { customApp } = await inquirer.prompt([{
      type: "input",
      name: "customApp",
      message: `App? (Enter to use auto-resolved: ${resolvedApp}):`,
      default: "",
    }]);
    appOverride = customApp.trim();
  }

  const { specPath } = await inquirer.prompt([{
    type: "input",
    name: "specPath",
    message: "Spec file? (Enter to run all mobile tests):",
    default: "",
  }]);

  const config = target === "remote"
    ? "mobile/configs/wdio.remote.config.ts"
    : "mobile/configs/wdio.local.config.ts";

  let envVars = `TSX_TSCONFIG_PATH=mobile/tsconfig.json APPIUM_PLATFORM_NAME=${platform}`;
  if (target === "remote") envVars += ` MOBILE_ENV=${mobileEnv}`;
  if (appOverride) envVars += ` APPIUM_APP=${appOverride}`;

  let cmd = `cross-env ${envVars} wdio ${config}`;
  if (specPath.trim()) cmd += ` --spec ${specPath.trim()}`;

  runCommand(cmd);
}

// --- helpers

function capitalize(s) {
  const map = { reg: "Regression", int: "Integrated", review: "Review" };
  return map[s] ?? s.charAt(0).toUpperCase() + s.slice(1);
}

// --- Entry point

async function main() {
  const { type } = await inquirer.prompt([{
    type: "list",
    name: "type",
    message: "Test type?",
    choices: [
      { name: "api    - Playwright API tests  (api/tests/)",  value: "api" },
      { name: "ui     - Playwright UI tests   (ui/tests/)",   value: "ui" },
      { name: "mobile - WebdriverIO + Appium  (mobile/tests/)", value: "mobile" },
    ],
  }]);

  if (type === "mobile") {
    await runMobile();
  } else {
    await runPlaywright(type);
  }
}

main().catch(console.error);
