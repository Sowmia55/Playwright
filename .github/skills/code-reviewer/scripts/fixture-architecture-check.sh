#!/usr/bin/env bash
# fixture-architecture-check.sh
# Heuristic scan of changed UI files for class + Playwright fixture pattern.
# Rule: .cursor/rules/ui-page-util-fixtures.mdc
# Invoked by: .github/skills/code-reviewer/scripts/static-analysis.sh

set -uo pipefail

ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=collect-changes.sh
source "$SCRIPT_DIR/collect-changes.sh"

# Paths excluded from standalone-function heuristics (assertions / selectors / auth / helpers).
is_excluded_domain_file() {
  case "$1" in
    *-assertions.ts|*assertions.ts|*listing-filter-utils.ts|*listing-pagination.ts) return 0 ;;
    */auth/*|ui/support/helpers/*) return 0 ;;
    *) return 1 ;;
  esac
}

is_selector_domain_file() {
  case "$1" in
    */selector.ts|*/selectors.ts|*-selectors.ts|*-selector.ts) return 0 ;;
    *) return 1 ;;
  esac
}

echo "=========================================================="
echo " Fixture Architecture Check (UI - all domains)"
echo "=========================================================="

FOUND=0
while IFS= read -r file; do
  [[ -z "$file" ]] && continue
  [[ ! -f "$file" ]] && continue

  # --- ui/support/domain: exported functions that take Page ---
  if [[ "$file" == ui/support/domain/* ]] && [[ "$file" == *.ts ]]; then
    if is_excluded_domain_file "$file"; then
      continue
    fi
    while IFS= read -r line; do
      echo "FIXTURE-ARCH [standalone-page-function]: $line"
      echo "  -> See .cursor/rules/ui-page-util-fixtures.mdc"
      FOUND=1
    done < <(rg -n 'export (async )?function \w+' "$file" 2>/dev/null | rg 'page:\s*Page' || true)
  fi

  # --- ui/tests: manual util construction (non-serial specs only) ---
  if [[ "$file" =~ ^ui/tests/.+\.spec\.ts$ ]]; then
    if rg -q 'createAndNavigateSharedListingSerialUtil|createSharedListingSerialContext' "$file" 2>/dev/null; then
      continue
    fi
    while IFS= read -r line; do
      echo "FIXTURE-ARCH [manual-util-in-spec]: $line"
      echo "  -> Use Playwright fixture from ui/support/fixtures/<domain>/ unless serial beforeAll helper"
      FOUND=1
    done < <(
      rg -n 'new \w+(UtilImpl|PageUtilImpl|Utils)\(' "$file" 2>/dev/null || true
    )
  fi

  # --- ui/tests: direct selector construction ---
  if [[ "$file" =~ ^ui/tests/.+\.spec\.ts$ ]]; then
    while IFS= read -r line; do
      echo "FIXTURE-ARCH [manual-selector-in-spec]: $line"
      echo "  -> Prefer *Sel fixture for this domain"
      FOUND=1
    done < <(rg -n 'new \w+Selector\(' "$file" 2>/dev/null || true)
  fi

  # --- new util class without fixture registration (best-effort) ---
  if [[ "$file" == ui/support/domain/* ]] && [[ "$file" == *.ts ]]; then
    if ! is_excluded_domain_file "$file" && ! is_selector_domain_file "$file"; then
      while IFS= read -r class_name; do
        if ! rg -q "$class_name" ui/support/fixtures/ 2>/dev/null; then
          echo "FIXTURE-ARCH [missing-fixture]: $file defines $class_name but no reference under ui/support/fixtures/"
          FOUND=1
        fi
      done < <(
        rg -o 'export class \w+(UtilImpl|PageUtilImpl|Utils)' "$file" 2>/dev/null |
          sed 's/^export class //' |
          sort -u || true
      )
    fi
  fi

  # --- new selector class without fixture registration (best-effort) ---
  if [[ "$file" == ui/support/domain/* ]] && is_selector_domain_file "$file"; then
    while IFS= read -r class_name; do
      [[ -z "$class_name" ]] && continue
      if ! rg -q "$class_name" ui/support/fixtures/ 2>/dev/null; then
        echo "FIXTURE-ARCH [missing-selector-fixture]: $file defines $class_name but no reference under ui/support/fixtures/"
        FOUND=1
      fi
    done < <(
      rg -o 'export class \w+Selector' "$file" 2>/dev/null |
        sed 's/^export class //' |
        sort -u || true
    )
  fi

done < <(collect_changed_files)

if [[ "$FOUND" -eq 0 ]]; then
  echo "No fixture-architecture heuristic warnings in changed UI files."
fi

echo ""
