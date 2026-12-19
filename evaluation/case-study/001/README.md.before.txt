# CORE · development handoff

CORE helps a developer predict what a system will do and inspect the code
behind that prediction. The [engineering guide](docs/CORE-Engineering-Guide.md)
is the brief. Phase 0 has a local prototype. No product has been deployed.

**Start with the [replay walkthrough and change review](fixtures/grid-replay/SPEC.md).**
Then inspect the [evaluation record](evaluation/protocol.md) and [test output](evaluation/results/smoke.log).
The deliberately faulty control is part of the test suite.

## Work locally

Use Node 24.10.0 and npm 11.6.1. Node runs erasable TypeScript and its built-in
test runner directly. SQLite is experimental in this runtime. npm was available
with cached dependencies. There is no workspace split or bundler yet.

```sh
npm ci --ignore-scripts
npm run check
bash evaluation/smoke.sh
sha256sum -c evaluation/results/inputs.sha256
```

The smoke script needs Bash, GNU sed and a populated npm cache. It tests
a clean copy, breaks the unique key there and requires a specific failure.
The checksum list covers the recorded inputs. Changes require a fresh review.

[AGENTS.md](AGENTS.md) directs a coding session to the [skill](skills/core/SKILL.md).
For a fresh-session check ask “What happens when a fill returns after a
disconnect, and where can I verify that?” Record whether the host found the
instructions unaided, located the constraint and consumer, and identified
the two possible ledger outcomes. Native skill discovery remains untested.

## Repository and release plan

Keep one source history so a product revision, its examples and its evaluation
can be audited together. Keep target repositories in separate workspaces.

| Area | Contents and release boundary |
|---|---|
| skills/core | Portable instructions and templates. First distribution candidate. |
| src (planned) | One TypeScript package for shared logic and thin CLI. Split into packages when the explorer actually needs them. |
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

Each handoff should name the baseline, show a changed case and a preserved
case, link source and raw checks, disclose failures and identify the next
decision. Routine engineering stays with the agent. Owner feedback determines
whether the explanation is useful and which consequential policies to accept.
