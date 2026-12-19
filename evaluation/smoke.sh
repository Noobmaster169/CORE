#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cp -R package*.json tsconfig.json fixtures "$work/"
cd "$work"
npm ci --offline --no-audit --ignore-scripts --no-fund
npm run check
# Break only the durable insert in this disposable copy.
sed -i 's/else record(db, key,/else record(db, null,/' fixtures/grid-replay/src/fill-processor.ts
if node --test --test-isolation=none --test-name-pattern='durable replay' fixtures/grid-replay/tests/restart.test.ts > fault.log 2>&1; then
  echo 'Regression escaped detection' >&2
  exit 1
fi
grep -F 'rows, units = 3,14' fault.log
grep -F 'ERR_ASSERTION' fault.log
echo 'Restart assertion detected removal of durable identity.'
