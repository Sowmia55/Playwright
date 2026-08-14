#!/usr/bin/env bash
# scan-domain.sh
# Lists spec files, domain support classes, fixture registries, and smoke-tagged
# tests for the coverage-gap-analyzer skill (Step 2).
#
# Usage:
#   bash scripts/scan-domain.sh
#   bash .github/skills/coverage-gap-analyzer/scripts/scan-domain.sh
#
# On Windows, run via Git Bash:
#   & "C:\Program Files\Git\bin\bash.exe" .github/skills/coverage-gap-analyzer/scripts/scan-domain.sh

set -uo pipefail

ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$ROOT"

section() {
  echo ""
  echo "=== $1 ==="
}

section "API spec files (api/tests/)"
find api/tests -name '*.spec.ts' -type f 2>/dev/null | sort || echo "(none)"

section "UI spec files (ui/tests/)"
find ui/tests -name '*.spec.ts' -type f 2>/dev/null | sort || echo "(none)"

section "Domain support API classes (api/support/domain/, shared/domain/)"
find api/support/domain shared/domain -name '*.ts' -type f \
  ! -name 'index.ts' \
  ! -path '*/models/*' \
  ! -path '*/constants/*' \
  2>/dev/null | sort || echo "(none)"

section "Fixture data registries (data-registry.ts)"
find api/fixtures ui/fixtures shared/fixtures -name 'data-registry.ts' -type f 2>/dev/null | sort || echo "(none)"

section "Smoke-tagged tests (tag: in spec files)"
grep -rn "tag:" api/tests/ ui/tests/ --include="*.spec.ts" 2>/dev/null || echo "(none)"
