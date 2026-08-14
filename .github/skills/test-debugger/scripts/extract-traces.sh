#!/usr/bin/env bash
# extract-traces.sh
# Unzips trace.zip for each given test-results folder into test-results/trace-debug/.
#
# Usage: bash extract-traces.sh <folder1> [folder2 ...]

set -uo pipefail

ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"

if [ $# -eq 0 ]; then
  echo "Usage: bash extract-traces.sh <folder1> [folder2 ...]"
  exit 1
fi

mkdir -p test-results/trace-debug

for folder in "$@"; do
  zip="${folder}/trace.zip"
  if [ ! -f "$zip" ]; then
    echo "MISSING trace.zip in ${folder}"
    continue
  fi
  out="test-results/trace-debug/$(basename "$folder")"
  mkdir -p "$out"
  unzip -o -q "$zip" -d "$out"
  echo "Extracted: ${out}"
done
