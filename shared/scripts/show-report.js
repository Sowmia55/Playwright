#!/usr/bin/env node

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');

// Parse CLI args: --port=9324 --host=localhost
const args = Object.fromEntries(
  process.argv.slice(2)
    .filter((a) => a.startsWith('--'))
    .map((a) => a.slice(2).split('='))
);
const port = args.port || '9324';
const host = args.host || null;

// Load .env from repo root
const envPath = path.resolve(__dirname, '../../.env');
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf-8')
    .split('\n')
    .forEach((line) => {
      const match = line.match(/^\s*([^#=\s]+)\s*=\s*"?([^"]*)"?\s*$/);
      if (match) process.env[match[1]] = match[2];
    });
}

const useAllure = process.env.NEED_ALLURE_REPORT !== 'false';

function killPort(p) {
  try {
    if (os.platform() === 'win32') {
      execSync(`FOR /F "tokens=5" %a IN ('netstat -aon ^| findstr :${p}') DO taskkill /F /PID %a`, { stdio: 'ignore' });
    } else {
      execSync(`lsof -ti:${p} | xargs kill -9`, { stdio: 'ignore' });
    }
  } catch {
    // port not in use - fine
  }
}

if (useAllure) {
  console.log('Opening Allure report (NEED_ALLURE_REPORT=true)...');
  try {
    execSync('npx allure serve allure-results', { stdio: 'inherit' });
  } catch (e) {
    console.error('Failed to open Allure report:', e.message);
    process.exit(1);
  }
} else {
  console.log(`Opening Playwright HTML report on port ${port} (NEED_ALLURE_REPORT=false)...`);
  killPort(port);
  try {
    const hostFlag = host ? ` --host ${host}` : '';
    execSync(`npx playwright show-report --port ${port}${hostFlag}`, { stdio: 'inherit' });
  } catch (e) {
    console.error('Failed to open Playwright report:', e.message);
    process.exit(1);
  }
}
