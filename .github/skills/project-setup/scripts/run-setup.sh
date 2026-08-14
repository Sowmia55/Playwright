#!/usr/bin/env bash
# run-setup.sh
# Installs dependencies, Playwright CLI, browsers, and runs type check.
# Run verify-prereqs.sh first — this script assumes Node.js and npm are available.

set -euo pipefail

ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$ROOT"

run_step() {
  local label="$1"
  shift
  echo ""
  echo "=== $label ==="
  if "$@"; then
    echo "✅ $label — done"
  else
    echo ""
    echo "❌ $label — FAILED"
    echo "See .github/skills/project-setup/references/troubleshooting-guide.md for fixes."
    exit 1
  fi
}

echo ""
echo "=========================================================="
echo "  Playwright Project Setup"
echo "=========================================================="

# --- Step 1: Install dependencies -------------------------------------------
run_step "npm install" npm install

# --- Step 2: Install Playwright CLI globally ----------------------------------
run_step "npm install -g playwright" npm install -g playwright

# --- Step 3: Install browsers -------------------------------------------------
OS_TYPE="$(uname -s 2>/dev/null || echo 'Unknown')"
if [[ "$OS_TYPE" == MINGW* ]] || [[ "$OS_TYPE" == MSYS* ]] || [[ "$OS_TYPE" == CYGWIN* ]] || [[ "${OS:-}" == "Windows_NT" ]]; then
  run_step "Install Playwright browsers" env PLAYWRIGHT_BROWSERS_PATH= npm run install:browsers
else
  run_step "Install Playwright browsers" env -u PLAYWRIGHT_BROWSERS_PATH npm run install:browsers
fi

# --- Step 4: Type check -------------------------------------------------------
run_step "npm run type:check" npm run type:check

echo ""
echo "=========================================================="
echo "  Setup complete."
echo "  Run 'env -u PLAYWRIGHT_BROWSERS_PATH npm run test:smoke -- --reporter=line'"
echo "  to verify the environment end-to-end."
echo "=========================================================="
echo ""
