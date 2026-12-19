# Development record · 19 December 2026

This is a self-review of a synthetic fixture. No production repository,
human comprehension outcome or comparative advantage was evaluated.
Git history was unavailable. [Input hashes](results/inputs.sha256) identify
the files used for this [smoke run](results/smoke.log). See the
[reproduction commands](../README.md).

## What changed

Nine checks passed with Node 24.10.0 and TypeScript 5.9.3. The second run
in the log deliberately disables durable identity in a temporary copy.
Its assertion failure is the required outcome. The concurrent test launches
two processes without synchronizing their exact insert times. Recovery
faults simulate interruptions. Only the replay check requires process exit.

## Tool trial

The question was how the processor hands work to the executor.

- Source search and type checking located the writer, pending query and
  explicit test caller. Following those links required reading the processor,
  store, executor and test. A type check alone cannot prove replay behavior.
- [Graphify](https://github.com/graphify-labs/graphify) 0.8.39 ran locally on
  the fixture source and tests before the walkthrough was added. From a copy
  containing only src and tests run `graphify update . --no-cluster`,
  `graphify explain processor`, `graphify explain sendNext` and
  `graphify path processor sendNext`. The extra indexing step produced 23
  nodes and 65 edges. The two-hop path was through recovery.test.ts importing
  both symbols. Useful for test discovery. It missed the pending-row handoff
  in that query. No execution latency comparison was recorded.
- The [pinned SGE template](https://github.com/grabow/spec-growth-engine/blob/8e478c19f60f9dc0fc4224dc9ff9cdbe2c81573a/spec-growth-engine/SPEC-TEMPLATE.md)
  separates outward criteria from verification and uses project-relative
  ownership globs. For this example the store owns src/store.ts and the
  replay criterion maps to tests/restart.test.ts. The walkthrough is
  SGE-inspired Markdown. Native SGE was unavailable locally. No compatibility
  or native performance result is claimed.
- The [Atlas README](https://github.com/afetiu/project-atlas/blob/4d4eec6bf3e9320b56a6c839b04e28594c787885/README.md)
  describes proposals around an editable model. Documentation review only.
  Trial its representation of the pending-row handoff before investing in UI.

**Next experiment.** Retrieve the writer, shared state, reader and test in one
packet. Check whether a fresh session can explain both unknown outcomes
without reconstructing that chain. Record missed links and repeat lookups.

## Research plan · draft, unfrozen

Keep this fixture and all previously inspected guide examples in development.
Reserve unseen projects for SWE-QA comprehension and use the official
FeatureBench harness for implementation. Keep keys, grading patches and
prior outputs out of solver workspaces. Start with vanilla and CORE on the
same pinned tasks, host, model, settings, permissions and time budget.
Add native providers only under matched conditions. Account for setup,
helpers, retries and failures. Record the section 20 run fields as JSONL.
Freeze IDs, splits, versions, limits, timeout rules, exclusions, grading and
analysis before reported runs. Report paired outcomes and raw denominators.

Separately record owner predictions and corrections at delayed follow-ups
and track upkeep and repeated lookups across an ordered maintenance series.
No paid model batch was launched. Estimate cost from measured pilot usage
times planned tasks, methods and repeats before requesting a budget.
Publication and deployment remain separate decisions.
