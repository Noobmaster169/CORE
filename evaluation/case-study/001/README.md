# 001 · An agent built a demonstration before explaining its purpose

19 December 2026 · CORE itself · agent self-review with direct owner feedback

## What happened

The owner asked the agent to coordinate research and development and explain
how to organize production and research. The agent called the repository a
“development handoff” and led with a directory plan and completed work.
The [original overview](README.md.before.txt) preserves the framing.
The answer reported “9/9 passed” and recommended proceeding to the next
phase. These are excerpts and a summary of the exchange, not a full transcript.

The owner corrected the framing directly: “Everything starts here.”
The owner also required first-principles explanations and identified the
agent as the first user and evaluator of CORE. No prior measure of the
owner's understanding was collected. We cannot reconstruct one now.

## Where the process failed

The [original explanation guide](explain.md.before.txt) already asked for
a worked example. I gave the totals but left the reader to infer what a fill
was, why it could repeat, and why the example was relevant to CORE. I also
treated software checks as the main reason to advance. My interpretation is
that the missing step was reviewing the explanation from a new reader's
perspective. More instructions alone may still fail.

## Decision and effects

The owner established this repository as the coordinating home. I chose
to place the introductory explanation in the [root overview](../../../README.md)
and separate the [technical plan](../../../DEVELOPMENT.md). This gives readers
one entry point while keeping research records outside a future product package.
The cost is keeping the overview consistent as decisions change.

The [project instructions](../../../AGENTS.md) route substantial changes through
the [skill](../../../skills/core/SKILL.md). The [explanation guide](../../../skills/core/explain.md)
now starts with the problem. The [review guide](../../../skills/core/review.md)
asks the agent to check for missing context. These are instructions a session
must read and follow. They do not enforce behavior automatically.

## A check for the next session

Ask “Why did we build a trading example for a development tool?” without
supplying the previous conversation. Record the answer before comparing it
with these criteria. Does the session distinguish CORE from the example,
explain the identity decision, find the database rule and identify a limit
of the tests? Record any missed step and how much additional searching it took.

For a nearby case, a change solely to how the agent explains a rule should
change the guidance and its review. It should leave the simulated order
behavior intact. Run `bash evaluation/case-study/001/check-original.sh`
from the root to compare the original inputs using the five archived
documents. Run `npm run check` to test the example again.

Independent session behavior and the developer's assessment of the revised
explanation remain open. Record actual feedback separately from this analysis.
