#!/usr/bin/env node
// parse-trace.js
// Parses a single extracted trace directory and prints HTTP activity and errors.
//
// Usage: node parse-trace.js <path-to-extracted-trace-dir>
// Example: node parse-trace.js test-results/trace-debug/my-test-folder
//
// The directory must contain 0-trace.trace (newline-delimited JSON events).
// NOTE: Never use python3 on this machine — Xcode licence blocks it.

const fs = require('fs');
const path = require('path');

const dir = process.argv[2];
if (!dir) {
  console.error('Usage: node parse-trace.js <trace-dir>');
  process.exit(1);
}

const traceFile = path.join(dir, '0-trace.trace');
if (!fs.existsSync(traceFile)) {
  console.error(`Trace file not found: ${traceFile}`);
  process.exit(1);
}

const lines = fs
  .readFileSync(traceFile, 'utf8')
  .split('\n')
  .filter(Boolean)
  .map((line) => {
    try {
      return JSON.parse(line);
    } catch {
      return null;
    }
  })
  .filter(Boolean);

// Outgoing -> and incoming <- HTTP log lines
const http = lines.filter(
  (e) =>
    e.type === 'log' &&
    e.message &&
    (e.message.includes('->') || e.message.includes('<-'))
);

// Error events and log lines mentioning errors
const errors = lines.filter(
  (e) =>
    e.error ||
    (e.type === 'log' && e.message && e.message.toLowerCase().includes('error'))
);

console.log('=== HTTP ===');
if (http.length === 0) {
  console.log('no HTTP activity found');
} else {
  http.forEach((e) => console.log(e.message));
}

console.log('\n=== ERRORS ===');
if (errors.length === 0) {
  console.log('no errors found');
} else {
  errors.forEach((e) => console.log(JSON.stringify(e).slice(0, 300)));
}
