#!/usr/bin/env bash
# verify-prereqs.sh
# Checks all prerequisites required to run Playwright tests in this repo.
#
# Checks:
#   - Node.js version (must be 18+)
#   - npm presence
#   - Global Playwright CLI presence
#   - Optional .env file
#
# Outputs a PASS/FAIL line per check and exits 0 only when all checks pass.

set -uo pipefail

exit_code=0

check() {
  local label="$1"
  local status="$2"  # "pass" or "fail"
  local detail="$3"

  if [[ "$status" == "pass" ]]; then
    echo "  ✅ $label — $detail"
  else
    echo "  ❌ $label — $detail"
    exit_code=1
  fi
}

ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$ROOT"

echo ""
echo "=========================================================="
echo "  Prerequisites Check"
echo "=========================================================="
echo ""

# --- Node.js -----------------------------------------------------------------
if command -v node &>/dev/null; then
  NODE_VER="$(node --version 2>&1)"
  NODE_MAJOR="$(node --version | sed 's/v//' | cut -d. -f1)"
  if [[ "$NODE_MAJOR" -ge 18 ]]; then
    check "Node.js >= 18" "pass" "$NODE_VER"
  else
    check "Node.js >= 18" "fail" "Found $NODE_VER — requires v18 or higher. macOS: brew install node | Windows: winget install OpenJS.NodeJS.LTS"
  fi
else
  OS_TYPE="$(uname -s 2>/dev/null || echo 'Unknown')"
  if [[ "$OS_TYPE" == "Darwin" ]]; then
    check "Node.js >= 18" "fail" "node not found — macOS: run 'brew install node' OR download .pkg from https://nodejs.org"
  elif [[ "$OS_TYPE" == "Linux" ]]; then
    check "Node.js >= 18" "fail" "node not found — use nvm: curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash"
  else
    check "Node.js >= 18" "fail" "node not found — Windows: winget install OpenJS.NodeJS.LTS OR download from https://nodejs.org"
  fi
fi

# --- npm (bundled with Node.js) ----------------------------------------------
if command -v npm &>/dev/null; then
  NPM_VER="$(npm --version 2>&1)"
  check "npm (bundled with Node.js)" "pass" "$NPM_VER"
else
  check "npm (bundled with Node.js)" "fail" "npm not found — reinstall Node.js (npm is included). See Node.js fix above"
fi

# --- Global Playwright CLI ---------------------------------------------------
if command -v playwright &>/dev/null; then
  PW_VER="$(playwright --version 2>&1 | head -1)"
  check "Playwright CLI (global)" "pass" "$PW_VER"
else
  check "Playwright CLI (global)" "fail" "playwright not found in PATH — run: npm install -g playwright"
fi

# --- PLAYWRIGHT_BROWSERS_PATH warning ----------------------------------------
if [[ -n "${PLAYWRIGHT_BROWSERS_PATH:-}" ]]; then
  echo "  ⚠️  PLAYWRIGHT_BROWSERS_PATH is set to: $PLAYWRIGHT_BROWSERS_PATH"
  echo "      Unset this before browser install and test runs (Cursor sandbox issue)."
  echo "      macOS/Linux: env -u PLAYWRIGHT_BROWSERS_PATH npm run install:browsers"
  echo "      Windows PS:  \$env:PLAYWRIGHT_BROWSERS_PATH = \$null; npm run install:browsers"
fi

# --- .env files --------------------------------------------------------------
echo ""
echo "=========================================================="
echo "  Environment Files"
echo "=========================================================="
echo ""

if [[ -f "$ROOT/.env" ]]; then
  check ".env (root)" "pass" "exists"
else
  echo "  ⚠️  .env (root) — missing (optional) — create locally if tests need BASE_URL or secrets"
fi

# --- Summary -----------------------------------------------------------------
echo ""
if [[ $exit_code -eq 0 ]]; then
  echo "All prerequisite checks passed. Proceed with run-setup.sh."
else
  echo "One or more checks failed. Fix the issues above before running run-setup.sh."
fi

exit $exit_code
