# Setup Principles

These rules govern the entire project-setup workflow from Step 1 through Step 7.

---

## Core Rules

| Principle | Detail |
|-----------|--------|
| **Run before explaining** | Always execute the relevant script or command and report its actual output — do not guess the outcome. |
| **One step at a time** | Complete and verify each step before moving to the next. Do not batch steps when a failure in an earlier step would invalidate a later one. |
| **Report exact errors** | Always include the full error message from a failed command, not a paraphrase. |
| **Never modify repo files to fix env issues** | Setup problems (wrong Node version, missing browsers, bad PATH) must be resolved in the developer's environment, not by altering `package.json`, `playwright.config.js`, or any tracked file. |
| **Confirm success explicitly** | After each step completes, state whether it succeeded or failed before proceeding. |

---

## Environment Assumptions

- The developer is working on macOS, Linux, or Windows with a zsh/bash/PowerShell terminal.
- They have already cloned the repository and `cd`-ed into the workspace root.
- Node.js and npm are installed (or will be installed as part of Step 1).
- Internet access is required for `npm install` and browser downloads.

---

## npm Rule

This repo uses **npm** with `package-lock.json`. Do not run `yarn install` or add Yarn lockfiles.

---

## PLAYWRIGHT_BROWSERS_PATH Rule

Cursor and some CI sandboxes inject `PLAYWRIGHT_BROWSERS_PATH` pointing to a cache without installed browsers. **Always unset this variable** before `npm run install:browsers` and before any Playwright test run in this repo.

---

## Scoping

- If the user reports a specific failure (e.g. "browser install fails"), jump directly to the relevant troubleshooting section in `troubleshooting-guide.md` rather than running all steps.
- If the user has a fresh clone, run all steps in order.
