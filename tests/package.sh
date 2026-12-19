#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p releases
release="core-$(./core --version)"
archive="$PWD/releases/$release.tar.gz"
temp=$(mktemp -d)
trap 'rm -rf "$temp"' EXIT
mkdir -p "$temp/${release}/src" "$temp/${release}/skills/core/templates"
mkdir -p "$temp/${release}/skills/core/agents"
cp skills/core/agents/openai.yaml "$temp/${release}/skills/core/agents/"
cp core QUICKSTART.md "$temp/${release}/"
cp src/{core.mjs,analysis.mjs,overview.mjs,explorer.html.template,workflow.md} "$temp/${release}/src/"
cp src/{contracts,graph,check-diagram,publish,system,diagram}.mjs "$temp/${release}/src/"
mkdir "$temp/${release}/src/vendor"
cp src/vendor/{js-yaml.cjs,LICENSE,dagre.mjs,dagre.LICENSE} "$temp/${release}/src/vendor/"
cp skills/core/{SKILL,analyze,explain,design,implement,review}.md "$temp/${release}/skills/core/"
cp skills/core/templates/{contract,decision,review}.md "$temp/${release}/skills/core/templates/"
tar --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner -czf "$temp/bundle.tar.gz" -C "$temp" "$release"
mkdir "$temp/clean"
tar -xzf "$temp/bundle.tar.gz" -C "$temp/clean"
cp -R fixtures/grid-replay "$temp/project"
cd "$temp/project"
git init -q
tool="$temp/clean/${release}/core"
# Install the skill from the unpacked release, independent of this repository.
export CODEX_HOME="$temp/isolated home"
test "$("$tool" --version)" = "${release#core-}"
"$tool" install-skill
skill="$CODEX_HOME/skills/core"
test -f "$skill/agents/openai.yaml"
test -f "$skill/workflow.md"
test ! -e .agents
test ! -e AGENTS.md
"$tool" init
test ! -e .core
"$tool" init --apply
node .core/core.mjs map
node .core/core.mjs analyze
test -s .core/README.md
test ! -e .core/explorer.html
node .core/core.mjs | grep -F 'Ask your coding agent'
test ! -e .core/notes
mkdir .core/notes
cat > .core/notes/replay.md <<'NOTE'
# Replay
The store retains the execution identity after restart. Check the consumer before changing it.

## Evidence
- `SPEC.md` existing decision
- `src/store.ts` record()
- `src/executor.ts` sendNext()
NOTE
cp .core/notes/replay.md .core/notes/overview.md
node .core/core.mjs view
test -s .core/index.html
grep -F 'Service hierarchy' .core/index.html
node .core/core.mjs validate
node .core/core.mjs review replay --apply
node .core/core.mjs context replay | grep -F '[unchanged]'
sed -i 's/identity TEXT UNIQUE/identity TEXT/' src/store.ts
node .core/core.mjs diff | grep -F 'changed: src/store.ts'
# Exercise the installed graph reader separately from the older note format.
mkdir "$temp/model"
cd "$temp/model"
"$tool" init --apply >/dev/null
cat > SPEC.md <<'MODEL'
---
id: example
parent: null
kind: system
contract: {purpose: Explain an installed service}
design:
  children: [app]
  diagram:
    question: What files can the reader see?
    direction: LR
    nodes:
      folder: {label: Project, kind: file}
      app: {kind: read}
    edges:
    - [folder, app, eligible files]
---
# Sample service
MODEL
mkdir app
cat > app/SPEC.md <<'MODEL'
---
id: app
parent: example
kind: container
contract: {provides: [Read a project]}
design:
  diagram:
    question: Which input reaches the reader?
    inputs: {folder: read}
    nodes:
      read: {kind: read, label: Read the files}
    edges: []
---
# Project reader
MODEL
node "$skill/scripts/core.mjs" validate >/dev/null
node "$skill/scripts/core.mjs" view
grep -q 'href="#node-app"' .core/index.html
test "$(grep -o 'eligible files' .core/index.html | wc -l)" -eq 2
test ! -e .core/README.md
node .core/core.mjs context app | grep -F 'Sample service / Project reader'
cp "$temp/bundle.tar.gz" "$archive"
sha256sum "$archive"
