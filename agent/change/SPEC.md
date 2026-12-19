---
id: agent.change
parent: agent
kind: component
contract:
  purpose: Works out who will be affected before changing a rule.
  provides:
  - A prediction, an implementation when authorized and a check of changed and preserved behavior.
  inputs: A requested behavior and the current owner, its parents and its consumers.
  outputs: A prediction, an implementation when authorized and a check of changed and preserved behavior.
  state: Keeps agreed intent separate from the behavior observed today.
  error_behavior:
  - If a caller would stop working, name the dependency and its effect before changing the promise.
  acceptance_criteria:
  - The review explains both a changed result and a neighboring case that still works.
design:
  approach: Trace both directions. The parents explain why the rule exists. The consumers reveal which other outcomes depend on it.
  verification: Rename a display title in a copy. Then remove a required identity instead.
  diagram:
    question: When does renaming a box break links?
    nodes:
      change: {at: [0, 0], label: Proposed change, detail: Rename a diagram box, kind: actor}
      owner: {at: [1, 0], label: Find its owner, detail: Read the component contract}
      callers: {at: [2, 0], label: Find affected parts, detail: Find who refers to this ID}
      keep: {at: [0, 1], label: Label only, detail: Old links still work}
      identity: {at: [1, 1], label: 'Did its ID change?', detail: Links use a permanent ID, kind: decision}
      verify: {at: [0, 2], label: Rebuild and compare, detail: Check both outcomes}
      broken: {at: [1, 2], label: References break, detail: Repair each use of the old ID, kind: stop}
    edges:
    - [change, owner, affected rule]
    - [owner, callers, component ID]
    - [callers, identity, references, vh]
    - [identity, keep, 'no']
    - [identity, broken, 'yes']
    - [keep, verify, same links]
    - [broken, verify, repair links]
depends_on:
- agent.investigate
- engine.command
code:
- skills/core/design.md
- skills/core/implement.md
- skills/core/review.md
- skills/core/templates/decision.md
- skills/core/templates/review.md
- src/workflow.md
status: implemented
---

# Change review

Changing a label and changing an identity can look equally small in a text editor. Only the second can break links.
