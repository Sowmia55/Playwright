#!/bin/bash

# Usage: ./shared/scripts/hyperexecute.sh [api/ui] [sit/dev/reg]

SUITE=${1:-api}
ENV=${2:-sit}

# Load .env
if [ -f .env ]; then
  set -a
  source .env
  set +a
fi

if [ -z "$LT_USERNAME" ] || [ -z "$LT_ACCESS_KEY" ]; then
  echo "❌ LT_USERNAME and LT_ACCESS_KEY must be set in .env"
  exit 1
fi

CONFIG="${SUITE}/configs/hyperexecute.${SUITE}.yaml"

if [ ! -f "$CONFIG" ]; then
  echo "❌ Config not found: $CONFIG"
  echo "   Valid options: api, ui"
  exit 1
fi

# Override TEST_ENV in the yaml at runtime via env var
export TEST_ENV=$ENV

# Download HyperExecute CLI if not present
if [ ! -f ./hyperexecute ]; then
  echo "⬇️  Downloading HyperExecute CLI..."
  OS=$(uname -s | tr '[:upper:]' '[:lower:]')
  curl -O "https://downloads.lambdatest.com/hyperexecute/${OS}/hyperexecute"
  chmod +x ./hyperexecute
fi

echo "🚀 Running HyperExecute"
echo "  Suite  : $SUITE"
echo "  Env    : $ENV"
echo "  Config : $CONFIG"
echo ""

./hyperexecute --user "$LT_USERNAME" --key "$LT_ACCESS_KEY" --config "$CONFIG"

EXIT_CODE=$?

echo ""
echo "=================================================="
echo "RESULTS"
echo "=================================================="
echo "HyperExecute Dashboard : https://hyperexecute.lambdatest.com"
echo "Automation Dashboard   : https://automation.lambdatest.com/build"
echo "=================================================="

exit $EXIT_CODE
