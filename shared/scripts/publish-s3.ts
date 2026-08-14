#!/usr/bin/env node

import { spawnSync } from "child_process";
import { existsSync, statSync } from "fs";
import * as path from "path";

interface Args {
  bucket: string;
  testPath?: string;
  module?: string;
  type: string;
  runId: string;
  runAttempt: string;
  label?: string;
  sources: string[];
  region?: string;
  dryRun: boolean;
  printPrefix: boolean;
}

function parseArgs(argv: string[]): Args {
  const args: Partial<Args> = { sources: [], dryRun: false, printPrefix: false };

  for (let i = 2; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--source") {
      const value = argv[++i];
      if (value) args.sources!.push(value);
      continue;
    }

    if (arg === "--dry-run") {
      args.dryRun = true;
      continue;
    }

    if (arg === "--print-prefix") {
      args.printPrefix = true;
      continue;
    }

    if (arg.startsWith("--") && i + 1 < argv.length) {
      const key = arg
        .slice(2)
        .replace(/-([a-z])/g, (_, c: string) => c.toUpperCase()) as keyof Args;
      const value = argv[++i];
      (args as unknown as Record<string, string>)[key as string] = value;
    }
  }

  return args as Args;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalize(input: string): string {
  return input.replace(/-+/g, "");
}

function deriveModule(testPath: string): string | null {
  const firstPath = testPath.trim().split(/\s+/)[0] || "";
  const match = firstPath.match(/(?:^|\/)(?:api|ui|mobile)\/tests\/([^/]+)/i);
  return match ? slugify(match[1]) : null;
}

function stripWord(s: string, word: string): string {
  if (!word || !s) return s;
  if (s === word) return "";
  const start = `${word}-`;
  const end = `-${word}`;
  if (s.startsWith(start)) s = s.slice(start.length);
  if (s.endsWith(end)) s = s.slice(0, -end.length);
  return s.replace(/^-+|-+$/g, "");
}

function cleanDescriptor(raw: string, module: string, type: string): string {
  const descriptor = slugify(raw);
  if (!descriptor) return "";

  let s = stripWord(descriptor, module);
  s = stripWord(s, type);
  s = s.replace(/^--+|-+$/g, "");

  if (!s) return "";
  if (normalize(s) === normalize(module) || normalize(s) === normalize(type)) {
    return "";
  }
  return s;
}

function buildS3Uri(args: Args): string {
  const module = args.module || deriveModule(args.testPath || "") || "unknown";
  const descriptor = cleanDescriptor(args.label || "", module, args.type);

  const parts = [module];
  if (descriptor) parts.push(descriptor);
  parts.push(args.type, args.runId, args.runAttempt);

  const prefix = parts.join("-");
  return `s3://${args.bucket}/playwright/my-cigna/${module}/${args.type}/${prefix}/`;
}

function uploadDirectory(
  localDir: string,
  s3Uri: string,
  args: Args,
  env: NodeJS.ProcessEnv,
): number {
  if (!existsSync(localDir)) {
    console.warn(`Source directory not found, skipping: ${localDir}`);
    return 0;
  }

  const stats = statSync(localDir);
  if (!stats.isDirectory()) {
    console.warn(`Source path is not a directory, skipping: ${localDir}`);
    return 0;
  }

  const dest = `${s3Uri}${path.basename(localDir)}/`;

  if (args.dryRun) {
    console.log(`[dry-run] aws s3 sync ${localDir} ${dest} --no-progress`);
    return 0;
  }

  console.log(`Uploading ${localDir} -> ${dest}`);
  const result = spawnSync("aws", ["s3", "sync", localDir, dest, "--no-progress"], {
    stdio: "inherit",
    env,
  });

  if (result.error) {
    console.error(`Failed to run aws s3 sync for ${localDir}: ${result.error.message}`);
    return 1;
  }

  return result.status ?? 1;
}

function main() {
  const args = parseArgs(process.argv);

  if (!args.bucket || !args.type || !args.runId || !args.runAttempt) {
    console.error(
      "Usage: publish-s3.ts --bucket <bucket> --type <api|ui|mobile> --run-id <id> --run-attempt <n>\n" +
        "[--module <module>] [--test-path <path>] [--label <label>] [--region <region>] [--dry-run]\n" +
        "--source <dir> [--source <dir>]",
    );
    process.exit(1);
  }

  if (args.module && args.testPath) {
    console.error("Either --module or --test-path must be provided to determine the S3 module folder.");
    process.exit(1);
  }

  const s3Uri = buildS3Uri(args);

  if (args.printPrefix) {
    const prefix = s3Uri.replace(`s3://${args.bucket}/`, "");
    console.log(prefix);
    process.exit(0);
  }

  console.log(`S3 destination prefix: ${s3Uri}`);

  const env: NodeJS.ProcessEnv = { ...process.env };
  if (args.region) {
    env.AWS_REGION = args.region;
  }
  if (!env.AWS_SESSION_TOKEN) {
    delete env.AWS_SESSION_TOKEN;
  }

  let exitCode = 0;
  for (const source of args.sources) {
    const code = uploadDirectory(source, s3Uri, args, env);
    if (code !== 0) exitCode = code;
  }

  process.exit(exitCode);
}

main();
