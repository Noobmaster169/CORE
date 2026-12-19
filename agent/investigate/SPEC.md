---
id: agent.investigate
parent: agent
kind: component
contract:
  purpose: Establishes how an existing behavior works.
  provides:
  - An explanation of the owner, the decision, its consumers and observable outcome.
  inputs: A concrete question, the current code and any existing contracts.
  outputs: An explanation of the owner, the decision, its consumers and observable outcome.
  state: Saves the decision in the owning contract when asked to maintain the model.
  error_behavior:
  - If a relationship cannot be established, mark it unknown. Never treat an import as proof of a call.
  acceptance_criteria:
  - A reader can tell which component would need to change.
design:
  approach: Follow a real input to the point that changes the result. Keep the new contract identical across two rebuilds and vary whether the saved page was edited.
  verification: Compare a successful refresh with a blocked refresh after editing the saved page.
  diagram:
    question: Where does an input change the result?
    context: Follow the running code from its entry point to the first decision that changes what another part sees.
    direction: TB
    inputs:
      request: entry
      source: entry
    outputs:
      agent.change: owner
    nodes:
      entry: {kind: read, label: Find the entry point, detail: 'Which call accepts this input?'}
      trace: {kind: transform, label: Follow the value, detail: Track reads and writes}
      owner: {kind: decision, label: Identify the owner, detail: 'Which part chooses the result?'}
    edges:
      - [entry, trace, Input and caller]
      - [trace, owner, State before and after]
depends_on:
- engine.command
code:
- skills/core/analyze.md
- skills/core/explain.md
- skills/core/templates/contract.md
status: implemented
---

# Trace the request

Following a value across boundaries lets the agent separate a caller from the component that owns a decision.
