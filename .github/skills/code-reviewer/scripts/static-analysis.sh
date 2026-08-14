#!/usr/bin/env bash
# static-analysis.sh
# Run TypeScript type check, ESLint, and Playwright dry-run against the workspace.
# Outputs results to stdout — does NOT fix anything.

set -uo pipefail

ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"

echo "=========================================================="
echo " TypeScript Type Check"
echo "=========================================================="
npm run type:check 2>&1 || true

echo ""
echo "=========================================================="
echo " ESLint Check"
echo "=========================================================="
npm run lint:check 2>&1 || true

echo ""
echo "=========================================================="
echo " Fixture Architecture Check (UI utils)"
echo "=========================================================="
bash .github/skills/code-reviewer/scripts/fixture-architecture-check.sh 2>&1 || true

echo ""
echo "=========================================================="
echo " Playwright Dry Run (UI)"
echo "=========================================================="
npm run test:dry-run:ui 2>&1 || true

echo ""
echo "=========================================================="
echo " Playwright Dry Run (API)"
echo "=========================================================="
npm run test:dry-run:api 2>&1 || true
