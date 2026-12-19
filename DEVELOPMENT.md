# Working on CORE

Start with [the project overview](README.md). These instructions cover the synthetic example and the proposed delivery sequence. The [engineering guide](docs/CORE-Engineering-Guide.md) records the longer-term goals and research plan.

## Test and package the preview

The Node 24 runtime includes the HTML renderer, YAML reader and graph
layout code. A target project needs no compiler or package installation.
Run these from the source root. Packaging uses Bash and GNU tar and sed.
The optional host check uses Python 3 and the locally installed Codex CLI.

```sh
node --test --test-isolation=none tests/*.test.mjs
bash tests/package.sh
timeout 20 python tests/discovery.py
./core validate
```

The package script creates a clean distribution and installs it in an
isolated Codex home and a temporary Git project. It checks both builders.
The package check writes `releases/core-0.0.8.tar.gz` once the unpacked
builders pass. The separate discovery test checks Codex's user and repository
skill scopes in an isolated profile. Neither check changes your personal skills. The
command version in src/core.mjs determines the package name and directory.
Use v0.0.8 for the Git tag. The previous 0.8.0 label was a numbering
error. Keep generated archives out of Git and preserve earlier study
evidence under its original names.

Keep commits focused on a single behavior and its tests. Rebuild the
tracked diagram when its contracts or renderer change. Run the checks
on a clean checkout and compare the archive from that checkout with
the release file before publishing. Tag the tested revision with the
version printed by `./core --version`, prefixed by `v`.

## Run the simulated order system

Use Node 24.10.0 and npm 11.6.1. Node runs erasable TypeScript and its built-in
test runner directly. SQLite is experimental in this runtime. npm was available
with cached dependencies. There is no workspace split or bundler yet.

```sh
npm ci --ignore-scripts
npm run check
bash evaluation/smoke.sh
bash evaluation/case-study/001/check-original.sh
```

The smoke script needs Bash, GNU sed and a populated npm cache. It tests
a clean copy, breaks the unique key there and requires a specific failure.
The last command verifies the original run using archived copies of documents changed since that run. It does not certify current instructions.

[AGENTS.md](AGENTS.md) directs a coding session to the [skill](skills/core/SKILL.md).
For a fresh-session check ask “What happens when a fill returns after a
disconnect, and where can I verify that?” Record whether the host found the
instructions unaided, located the constraint and consumer, and identified
the two possible ledger outcomes. See [the personal skill trial](evaluation/case-study/010.md) for the separate discovery and fresh-agent checks.

## Repository and release plan

Keep one source history so a product revision, its examples and its evaluation
can be audited together. Keep target repositories in separate workspaces.

| Area | Contents and release boundary |
|---|---|
| skills/core | Portable instructions and templates. First distribution candidate. |
| src | Local JavaScript command and workflow guide. Split into packages when the explorer actually needs them. |
| fixtures | Synthetic target projects and intentional defects. Development only. |
| evaluation | Protocols, scripts and sanitized results. Keep private data and grading material outside solver workspaces. |
| docs and future paper | Specification, decisions and technical report. Exclude from runtime. |

Ship a versioned, allowlisted artifact from a tested revision. Inspect its
file list and test it in a clean target before release. Keep local state
per worktree. No hosted service is required. Separate repositories would
make sense if private study data needs different access controls.

## Delivery gates

1. Finish Phase 0 with independent discovery and owner feedback on the
   worked example. Try native SGE when available and record setup overhead.
2. Deliver read-only context and validation. On both plain Markdown and
   existing contracts, retrieve the owner, rule, state reader, evidence and
   unknown as text and JSON. Test duplicate IDs, missing references,
   unsafe paths and deterministic output. Preview any setup writes.
3. Add TypeScript resolution for aliases, re-exports and consumers. Label
   unresolved callbacks. Verify the same target under relative and alias imports.
4. Review inferred workflows against source. Preserve corrections on refresh.
5. Compare revisions and invalidate old checks even after a private guard
   change. Reject conflicting edits and retain approved intent.
6. Trial Atlas before building an explorer. Require a demonstrated navigation
   problem and a read-only prototype before implementing edit proposals.


## Component contracts

The diagram uses the [SGE specification format](https://github.com/grabow/spec-growth-engine/blob/8e478c19f60f9dc0fc4224dc9ff9cdbe2c81573a/spec-growth-engine/SPEC-TEMPLATE.md).
Run `./core validate` for structural checks, `./core context engine.graph`
for a component in context and `./core view` to publish the diagram. The
[comparison with SGE](evaluation/case-study/008/README.md) documents the
independent implementation check and limits. The bundled js-yaml 4.3.3
distribution uses its [MIT license](src/vendor/LICENSE). It reads YAML
with the JSON schema. CORE never executes instructions from specification
text. Scope is one system per project. Ownership conflict checks inspect
eligible file names only. A structural pass does not prove implementation
coverage, detect all code drift or replace SGE's full validation suite.

The [diagram contract](skills/core/templates/contract.md) explains how to
add connected views to an SGE tree. Regenerate with `./core view` after
changing a drawing. The product suite checks the saved page against its
inputs. For a browser check, run `python tests/explorer.py` with Playwright
and Chromium, or `bash evaluation/case-study/009/check-page.sh` with
wkhtmltoimage for the diagram alone. Run
`bash evaluation/case-study/012/scenarios.sh` to exercise highlighting,
observations, uncovered branches and the All paths reset in WebKit.

## Offline layout library

The builder uses Dagre to place boxes along directed edges. It tries
other placements if arrows intersect. It emits plain SVG so opening a
saved diagram requires no network or JavaScript. The [license notices](src/vendor/dagre.LICENSE)
cover dagre-d3-es 7.0.14 and lodash-es 4.18.1. To reproduce the bundle
in a scratch directory with those packages and esbuild 0.28.1 installed,
run the following and compare the output with `src/vendor/dagre.mjs`.

```sh
echo 'export {Graph} from "dagre-d3-es/src/graphlib/index.js";export {layout} from "dagre-d3-es/src/dagre/layout.js"' |
  ./node_modules/.bin/esbuild --bundle --minify --format=esm --target=node24 --platform=node --outfile=dagre.mjs
```
