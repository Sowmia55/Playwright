---
name: playwright-cli
description: Operate Playwright from the terminal — test runs, codegen, traces, reports, and browser tools. Use when running commands, debugging with CLI, or exploring browser automation outside MCP.
---

# Playwright CLI

## Essential Commands

```bash
# Version and help
npx playwright --version
npx playwright -h

# Run tests
npx playwright test
npx playwright test tests/demo/login.spec.js
npx playwright test --project=chromium
npx playwright test -g "login"
npx playwright test --headed
npx playwright test --debug

# Codegen — record actions
npx playwright codegen https://the-internet.herokuapp.com/login

# Reports and traces
npx playwright show-report
npx playwright show-trace trace.zip

# Install browsers
npx playwright install
npx playwright install chromium

# List tests
npx playwright test --list

# Update snapshots
npx playwright test --update-snapshots
```

## Agent Definitions

```bash
# Regenerate Planner/Generator/Healer agents (after Playwright upgrade)
npx playwright init-agents --loop=vscode
```

## MCP Test Server

```bash
npx playwright run-test-mcp-server
```

Configure in `.cursor/mcp.json` for agent-driven test execution.

## Debug Workflow

1. `npx playwright test <file> --debug` — step through test
2. On failure with trace: `npx playwright show-trace test-results/.../trace.zip`
3. Use `codegen` to discover locators for new UI

## Project Config

Config file: `playwright.config.js` — testDir, projects, retries, reporters.
