---
id: engine.render.layout
parent: engine.render
kind: component
contract:
  purpose: Selects the declared diagram for each component or draws just the known relationships.
  provides:
  - An ownership diagram, linked components and an alternative text tree.
  inputs: The root, the parent of each part and the declared diagrams.
  outputs: A set of connected drawings and a text tree.
  state: Each component keeps its own scroll position, size setting and selected scenario while the page stays open.
  error_behavior:
  - An omitted relationship cannot appear automatically. A handoff has to be described by the agent.
  acceptance_criteria:
  - Each component is reachable through its owner.
design:
  approach: Choose the local diagram or use only known relationships. Include the parent path to navigate back.
  verification: Select a scenario, scroll to Publication and expand it. Collapse it and check the parent position and selected scenario.
  diagram:
    question: Which connections can the page show?
    context: The page uses the flow described in the contract. If a flow is missing, it can only show the declared relationships.
    direction: TB
    inputs:
      engine.graph: choose
    outputs:
      engine.render.svg: link
    nodes:
      choose: {kind: decision, label: 'Flow described?', detail: Read the component design}
      flow: {kind: read, label: Use the flow, detail: Include inherited connections}
      fallback: {kind: read, label: Use declared links, detail: Show known owners or providers}
      link: {kind: transform, label: Resolve the titles, detail: Link boxes by component ID}
    edges:
      - [choose, flow, Named transfers]
      - [choose, fallback, No drawing]
      - [flow, link, Data and conditions]
      - [fallback, link, Structural links]
depends_on:
- engine.render.svg
code:
- src/system.mjs
- tests/explorer.py
- tests/diagram.test.mjs
status: implemented
---

# View selection

The project supplies its own connections. Without a drawing, the page can only show relationships already recorded in the contracts.
