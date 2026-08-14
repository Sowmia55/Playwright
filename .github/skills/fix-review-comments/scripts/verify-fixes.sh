#!/usr/bin/env bash
# verify-fixes.sh
# Run TypeScript type check, ESLint, and Playwright dry-run after applying fixes
# to confirm no regressions were introduced. Outputs results to stdout — does NOT fix anything.

set -uo pipefail

ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"

echo "=========================================================="
echo " TypeScript Type Check (post-fix)"
echo "=========================================================="
npm run type:check 2>&1 || true

echo ""
echo "=========================================================="
echo " ESLint Check (post-fix)"
echo "=========================================================="
npm run lint:check 2>&1 || true

echo ""
echo "=========================================================="
echo " Playwright Dry Run - UI (post-fix)"
echo "=========================================================="
npm run test:dry-run:ui 2>&1 || true

echo ""
echo "=========================================================="
echo " Playwright Dry Run - API (post-fix)"
echo "=========================================================="
npm run test:dry-run:api 2>&1 || true

echo ""
echo "=========================================================="
