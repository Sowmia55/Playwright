---
name: project-setup
description: Initialize and configure this Playwright project — dependencies, browsers, config, CI, and MCP. Use when setting up a new machine, onboarding, or bootstrapping the test framework.
---

# Project Setup

## Prerequisites

- Node.js (https://nodejs.org)
- VS Code or Cursor IDE

## Initial Setup

```bash
git clone <repo-url>
cd Playwright
npm install
npx playwright install
```

## Verify Installation

```bash
node -v
npm -v
npx playwright --version
npx playwright test --list
npx playwright test tests/demo/login.spec.js
```

## Configuration Files

| File | Purpose |
|------|---------|
| `playwright.config.js` | Test runner config |
| `package.json` | Dependencies (`@playwright/test`) |
| `.cursor/mcp.json` | Playwright MCP for agent browser tools |
| `.github/workflows/playwright.yml` | CI pipeline |

## Agent Setup

```bash
npx playwright init-agents --loop=vscode
```

Creates:
- `.github/agents/` — Planner, Generator, Healer definitions
- `tests/seed.spec.ts` — Seed test
- `specs/` — Test plans directory

## Environment

Create `.env` (gitignored) for secrets:

```bash
BASE_URL=https://your-test-env.example.com
```

## Cursor Rules & Skills

- Rules: `.cursor/rules/*.mdc`
- Skills: `.cursor/skills/*/SKILL.md`

Reload Cursor after adding rules/skills.

## First Test Run

```bash
npx playwright test
npx playwright show-report
```
