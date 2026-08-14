#!/usr/bin/env node

/**
 * Wrapper for wdio mobile runs. Positional args are treated as --spec paths
 * so you can do: yarn test:mobile mobile/tests/claims/rx-cost-summary.spec.ts
 * instead of:  yarn test:mobile --spec mobile/tests/claims/rx-cost-summary.spec.ts
 */

const { execSync } = require("child_process");

const [, , ...args] = process.argv;

// Positional args become --spec flags; args already starting with -- pass through unchanged
const specFlags = args.map((a) => (a.startsWith("-") ? a : `--spec ${a}`)).join(" ");

const config = process.env.WDIO_CONFIG ?? "mobile/configs/wdio.remote.config.ts";

const base = [
  'cross-env',
  'TSX_TSCONFIG_PATH=mobile/tsconfig.json',
  process.env.MOBILE_ENV ? `MOBILE_ENV=${process.env.MOBILE_ENV}` : null,
  `APPIUM_PLATFORM_NAME=${process.env.APPIUM_PLATFORM_NAME ?? "Android"}`,
  `wdio ${config}`,
  specFlags,
].filter(Boolean)
 .join(" ");

console.log(`\nRunning: ${base}\n`);
try {
  execSync(base, { stdio: "inherit" });
} catch {
  process.exit(1);
}
