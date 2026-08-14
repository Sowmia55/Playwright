#!/usr/bin/env node
// parse-failures.js
// Reads test-results/.last-run.json and the latest Playwright JSON report,
// then prints a JSON array of failing tests to stdout.
//
// Usage: node parse-failures.js
//
// NOTE: Never use python3 on this machine — Xcode licence blocks it.

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const root = execSync('git rev-parse --show-toplevel').toString().trim();

// Locate the latest JSON report
let reportFile;
try {
  reportFile = execSync('ls playwright-report/test-results-*.json | sort | tail -1', {
    cwd: root,
  })
    .toString()
    .trim();
} catch {
  console.error('No test-results-*.json found in playwright-report/');
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(path.join(root, reportFile), 'utf8'));

const failures = data.runs.flatMap((r) =>
  r.tests
    .filter((t) => t.state === 'failed')
    .map((t) => ({
      spec: r.spec.relative,
      title: t.title[t.title.length - 1],
      folder: null, // caller resolves folder from test-results/ by fuzzy-matching title
    }))
);

if (failures.length === 0) {
  console.log('No failures found in the latest JSON report.');
  process.exit(0);
}

console.log(JSON.stringify(failures, null, 2));
