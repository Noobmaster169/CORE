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
    question: Does a changed rule still meet its promise?
    context: Follow each consumer of the changed data. A different result can mean the contract is stale or the code is wrong.
    direction: TB
    inputs:
      agent.investigate: find
    outputs:
      save: match
      mismatch: match
    nodes:
      find: {kind: read, label: Find the promise, detail: Read the existing contract}
      uses: {kind: read, label: Follow consumers, detail: Find who relies on this result}
      match: {kind: decision, label: 'Do they still agree?', detail: Compare with approved intent}
    edges:
      - [find, uses, Promised result]
      - [uses, match, Observed effects]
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

# Check the change

Changing a label and changing an identity can look equally small in a text editor. Only the second can break links.
