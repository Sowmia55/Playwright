#!/usr/bin/env bash
# collect-changes.sh
# Collects all locally changed file paths across:
#   - staged changes
#   - unstaged changes
#   - unpushed commits (with upstream fallbacks)
#   - untracked files (all paths, respecting .gitignore)
#
# Usage:
#   bash collect-changes.sh          # prints paths to stdout (code-reviewer Step 2)
#   source collect-changes.sh        # defines collect_changed_files() for other scripts

collect_changed_files() {
  {
    git diff --cached --name-only 2>/dev/null || true
    git diff --name-only 2>/dev/null || true
    git log @{u}.. --name-only --pretty=format: 2>/dev/null || true
    git ls-files --others --exclude-standard

    if ! git rev-parse --verify @{u} >/dev/null 2>&1; then
      git log origin/HEAD.. --name-only --pretty=format: 2>/dev/null ||
        git log --name-only --pretty=format: -5 2>/dev/null || true
    fi
  } | sort -u | grep -v '^\s*$' || true
}

if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
  set -uo pipefail
  cd "$(git rev-parse --show-toplevel)"
  collect_changed_files
fi
