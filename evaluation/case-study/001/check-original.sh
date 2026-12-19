#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../../.."
sed -E 's@  skills/core/templates/contract.md$@  evaluation/case-study/001/contract.md.before.txt@; s@  (skills/core/)?(README|AGENTS|SKILL|analyze|explain|implement|review)\.md$@  evaluation/case-study/001/\2.md.before.txt@' evaluation/results/inputs.sha256 | sha256sum -c -
