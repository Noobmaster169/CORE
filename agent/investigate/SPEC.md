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
    question: How do we know who protects a manual edit?
    nodes:
      call: {at: [0, 0], label: Follow the request, detail: ./core view}
      engine.command: {at: [1, 0], detail: Run the same command twice}
      engine.reader: {at: [2, 0], detail: Use the same new contract}
      checks: {at: [0, 1], label: Try two inputs, detail: Vary the saved page only}
      decision: {at: [1, 1], label: 'Who stops the write?', detail: Trace both results, kind: decision}
      engine.publisher: {at: [2, 1], detail: Checks the saved page}
      finding: {at: [1, 2], label: Publication decides, detail: The edited page survives, kind: file}
    edges:
    - [call, engine.command, request]
    - [engine.command, engine.reader, file list]
    - [engine.reader, engine.publisher, same checked model]
    - [engine.publisher, decision, write or refuse]
    - [checks, decision, compare]
    - [decision, finding, only one run writes]
depends_on:
- engine.command
code:
- skills/core/analyze.md
- skills/core/explain.md
- skills/core/templates/contract.md
status: implemented
---

# Investigation

The two inputs distinguish an actual decision from a coincidence.
