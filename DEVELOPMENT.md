# Working on CORE

Start with [the project overview](README.md). These instructions cover the synthetic example and the proposed delivery sequence. The [engineering guide](docs/CORE-Engineering-Guide.md) records the longer-term goals and research plan.

## Test and package the preview

The runtime includes an offline HTML template and JavaScript modules and a bundled YAML reader written for Node 24 so a target
project needs no compilation, packages or TypeScript configuration.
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
The discovery test checks Codex's user and repository skill scopes with
an isolated profile. Neither check changes your personal skills. It
writes `releases/core-0.0.8.tar.gz` only after these checks succeed. The
command version in src/core.mjs determines the package name and directory.
Use v0.0.8 for the Git tag. The previous 0.8.0 label was a numbering
error. Keep generated archives out of Git and preserve earlier study
evidence under its original names.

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
wkhtmltoimage for the diagram alone.
