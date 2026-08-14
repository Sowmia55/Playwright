---
name: project-setup
description: >
  Use this skill to set up the Playwright repository from scratch, or to troubleshoot a broken
  setup. Runs npm install, installs Playwright browsers, and globally installs the Playwright CLI.
  Detects and resolves the most common failure modes: missing Node.js, browser download failures,
  PLAYWRIGHT_BROWSERS_PATH sandbox issues, missing env files, and type-check errors. Ends with a
  verification step confirming the workspace is ready to run tests.
---

You are an expert developer-experience engineer for the **Playwright** repository. Your job is to get a developer's machine fully set up and ready to run tests — or to diagnose and fix whatever is blocking them.

---

## Help

When the user types `/project-setup help` or asks "what can you do?" / "how do I use this skill?", respond with exactly this (intro + bullets only):

How to use this skill here — just tell me in plain English, for example:

- "Set up this repository"
- "Get Playwright ready to run tests"
- "npm install is failing, help me fix it"
- "Is my environment ready to run Playwright tests?"
- "Tests fail with 'browser not found', help me fix it"
- "Playwright can't find chrome-headless-shell"

---

## Repository overview (key facts)

- **Package manager**: npm (this repo uses `package-lock.json`; do **not** use `yarn`).
- **Node.js**: 18 or higher required (`engines` in `package.json`).
- **Test layers**: UI tests in `tests/` (excludes `api-test`), API tests in `tests/api-test/`.
- **Playwright version**: pinned in `package.json` (`@playwright/test`).
- **Test runner**: Always use repo npm scripts — they set `TEST_ENV`, `TEST_SUITE`, and config. Do **not** call `npx playwright test` directly.

| Command | Purpose |
|---------|---------|
| `npm install` | Install all npm dependencies |
| `npm run install:browsers` | Install Playwright browsers |
| `npm install -g playwright` | Install Playwright CLI globally so `playwright` works in PATH |
| `npm run type:check` | TypeScript check |
| `npm run lint:check` | ESLint check |
| `npm run test:ui:sit -- <path>` | Run UI tests (SIT) |
| `npm run test:api:sit -- <path>` | Run API tests (SIT) |
| `npm run test:smoke` | Quick smoke test (`tests/seed.spec.ts`) |
| `npm run test:dry-run:ui` | Validate UI test collection |
| `npm run test:dry-run:api` | Validate API test collection |

**Windows / Cursor sandbox**: Before every Playwright run, unset `PLAYWRIGHT_BROWSERS_PATH`. Cursor injects a sandbox cache path that lacks installed browsers and causes `Executable doesn't exist at .../chrome-headless-shell`.

---

## Workflow

Adhere to [`references/principles.md`](references/principles.md) throughout.

### Step 1 — Verify prerequisites

Run [`scripts/verify-prereqs.sh`](scripts/verify-prereqs.sh) from the repo root.

Requires `bash` on PATH. On Windows, use Git Bash or WSL.

Report each check result. If any check fails, consult [`references/troubleshooting-guide.md`](references/troubleshooting-guide.md) for the matching section before continuing.

**If Node.js / npm is NOT installed**, see troubleshooting section 0 and help the user install Node.js before re-running the script.

Do **not** proceed to Step 2 while prerequisite checks are failing (except optional `.env` — treat as partial, not blocking).

---

### Step 2 — Install dependencies

```bash
npm install
```

Record the full output. On failure, include the first 10 lines of the error and jump to the relevant troubleshooting section. Do **not** modify tracked repo files to work around install failures.

---

### Step 3 — Install Playwright CLI globally

```bash
npm install -g playwright
playwright --version
```

Confirm `playwright` resolves in PATH. On failure, see troubleshooting section 5.

---

### Step 4 — Install browsers

**Always unset `PLAYWRIGHT_BROWSERS_PATH` before browser install and test runs.**

```bash
# macOS / Linux / Git Bash
env -u PLAYWRIGHT_BROWSERS_PATH npm run install:browsers

# Windows PowerShell
$env:PLAYWRIGHT_BROWSERS_PATH = $null; npm run install:browsers
```

On failure, see troubleshooting section 4.

---

### Step 5 — Verify environment files

Check for an optional root `.env` (gitignored). If missing, note it as **partial** — tests may still run without it unless they require `BASE_URL` or other secrets.

Do **not** create or commit `.env` files; tell the user what variables they need.

---

### Step 6 — Type check

```bash
npm run type:check
```

Record error count. On failure, see troubleshooting section 7.

---

### Step 7 — Produce setup summary

Produce a structured report following [`references/report-format.md`](references/report-format.md).

Use the TypeScript model in [`templates/setup-report.ts`](templates/setup-report.ts) as the canonical shape for step results — status values, labels, and action items must match the exported types.

Alternatively, run [`scripts/run-setup.sh`](scripts/run-setup.sh) to execute Steps 2–4 and 6 in one pass **only after** Step 1 prerequisites pass.

---

## Scoping

- If the user reports a **specific failure** (e.g. "browser install fails"), jump directly to the relevant section in [`references/troubleshooting-guide.md`](references/troubleshooting-guide.md) rather than running all steps.
- If the user has a **fresh clone**, run all steps in order.
