#!/usr/bin/env bash
# check-conflicts.sh
# Checks whether a domain folder already exists in api/support/domain/ and
# ui/support/domain/. Prints a warning if found.
#
# Usage: bash check-conflicts.sh <domain-kebab>
#   e.g. bash check-conflicts.sh notifications

set -uo pipefail

ROOT="$(git rev-parse --show-toplevel)"
DOMAIN="${1:-}"

if [[ -z "$DOMAIN" ]]; then
  echo "Usage: check-conflicts.sh <domain-kebab>" >&2
  exit 1
fi

CONFLICT=0

for DIR in \
  "api/support/domain/${DOMAIN}" \
  "api/support/fixtures/${DOMAIN}" \
  "ui/support/domain/${DOMAIN}" \
  "ui/support/fixtures/${DOMAIN}"; do
  if [[ -d "${ROOT}/${DIR}" ]]; then
    echo "⚠️  EXISTS: ${DIR}"
    CONFLICT=1
  fi
done

if [[ $CONFLICT -eq 0 ]]; then
  echo "✅ No conflicts found — safe to scaffold '${DOMAIN}'."
fi
