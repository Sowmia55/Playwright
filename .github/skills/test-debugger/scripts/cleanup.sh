#!/usr/bin/env bash
# cleanup.sh
# Removes temporary debug artifacts created during a debug session.
# Always ask the user before running this script.

set -uo pipefail

ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"

echo "Cleaning up debug artifacts..."

rm -rf test-results/trace-debug
echo "  Removed: test-results/trace-debug/"

echo "Done."
