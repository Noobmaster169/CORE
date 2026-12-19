---
name: core
description: Build or refresh an interactive system diagram of the current repository. Use for codebase onboarding, component ownership, data flows, failure paths and how a proposed change affects other parts.
---

# CORE

A bare `$core` means **build or refresh this repository's system diagram now**.
Use the current project unless the user names another. Assume the reader is
new to the service. Do the investigation, modeling, build and checks yourself.
Return one link to the finished diagram and a concrete path through it.
No project setup, second prompt or restart is needed to draw the diagram.

## Build or refresh

1. Read project instructions, [analyze.md](analyze.md), the workflow and
   [the contract template](templates/contract.md). Resolve skill files relative
   to the directory containing this SKILL.md. Keep the target repository as
   the working directory.
2. Inspect the actual project. Trace a real input through decisions and
   stored data to its outcome. Change one condition and follow the failure.
   Keep approved intent separate from observed behavior. Avoid secrets and
   excluded files. Never execute an unfamiliar project's own tools during
   discovery.
3. Find existing Spec Growth Engine (SGE) contracts and preserve identities,
   constraints and user edits. If absent, author the contracts yourself.
   Trace data through reads, decisions, calculations, storage and display.
   Match each child to the parent's incoming and outgoing transfers. Show
   test cases as selectable scenarios outside the operational path.
   The diagram is the entire saved experience. Keep reports and source lists
   off the page. Leave application code, AGENTS.md and local skill settings
   alone. Never run `init` for this workflow.
4. Run the builder as described below. Inspect the result, follow nested
   links, fix any issues and rebuild. If an edited destination prevents
   publication, preserve it and say that the visible page may be old.
   Report real limits without claiming that the reader understands.

## Find the builder

Use Node.js 24 and Git. Select the trusted builder that came with this skill.

- For a personal skill, use `scripts/core.mjs` and `workflow.md` inside this skill.
- For a skill opened directly from the CORE source or distribution, use
  `../../src/core.mjs` and `../../src/workflow.md` relative to this skill.
- For a trusted project installation under `.agents/skills/core` or
  `.core/skill`, use its workflow.md and the installed `.core/core.mjs`.

Resolve the builder to an absolute path. Run these yourself with the project
root as the working directory. In CORE development use `./core` in place of
`node "$builder"`.

```sh
node "$builder" validate
node "$builder" view --open
```

Use plain `view` for intermediate builds or if the user asks to skip opening.
Request a browser only for the final build. If the desktop is unavailable,
give the local file link. If CORE prints a Windows path, include it for
Win+R. A launcher request cannot prove the tab opened.
Verify that the result is the new system diagram at `.core/index.html`.
An empty model or an earlier notes page does not complete the request.

## Other requests

If the user gives a narrower task, follow it. For read-only questions use
[explain.md](explain.md) and show the relevant branch in chat without writes.
For a change read [design.md](design.md), [implement.md](implement.md) or
[review.md](review.md) as appropriate. Use the same builder with `context <id>`
to trace owners and consumers. Explain the deciding rule, its rationale,
what changes and what stays true. Respect requests for brevity.
