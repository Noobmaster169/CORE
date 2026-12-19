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
  state: The page contains the entire map. The browser remembers the current selection.
  error_behavior:
  - An omitted relationship cannot appear automatically. A handoff has to be described by the agent.
  acceptance_criteria:
  - Each component is reachable through its owner.
design:
  approach: Choose the local diagram or use only known relationships. Include the parent path to navigate back.
  verification: Compare the diagram with the text tree and open a child from each branch.
  diagram:
    question: Where do the boxes and arrows come from?
    nodes:
      input: {at: [0, 0], label: One component, detail: Its contract and children, kind: file}
      has: {at: [1, 0], label: 'Diagram supplied?', detail: Look in the part’s contract, kind: decision}
      use: {at: [2, 0], label: Use its layout, detail: Keep the named connections}
      fallback: {at: [0, 1], label: Show the known links, detail: Ownership or requirements}
      svg: {at: [1, 1], label: Prepare a view, detail: Link to child diagrams}
      page: {at: [2, 1], label: Embed in the page, detail: Repeat for every component, kind: file}
    edges:
    - [input, has, design]
    - [has, use, 'yes']
    - [has, fallback, 'no', split]
    - [use, svg, layout, split]
    - [fallback, svg, known links]
    - [svg, page, one view]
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
