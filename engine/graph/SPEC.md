---
id: engine.graph
parent: engine
kind: component
contract:
  purpose: Resolves ownership separately from dependency.
  provides:
  - A tree of containment and a second graph of requirements and consumers.
  inputs: One declaration per part.
  outputs: A tree of containment and a second graph of requirements and consumers.
  state: The relationships live in memory for one invocation. The next invocation builds them again.
  error_behavior:
  - Invalid ownership, missing dependencies, cycles or broken drawings stop publication.
  acceptance_criteria:
  - Following parents ends at the system. Following requirements cannot loop back.
design:
  approach: Each child has one parent. A component may need many other components. For each requirement the checker also records the reverse direction, so you
    can see what might break if the provider changes.
  verification: Try a dependency pointing to a removed component, then introduce a two-way cycle.
  children: [engine.graph.diagram]
  diagram:
    question: Can every component find its owner and providers?
    context: Ownership tells you where a part belongs. A dependency names a part whose behavior it needs.
    direction: TB
    inputs:
      engine.reader: index
    outputs:
      engine.render: ready
      abort: error
    nodes:
      index: {kind: transform, label: Index by ID, detail: One identity for each part}
      owners: {kind: decision, label: 'Valid parent tree?', detail: Each part has one owner}
      needs: {kind: decision, label: 'All providers found?', detail: Follow requirements for loops}
      engine.graph.diagram: {kind: decision, detail: Validate each data flow}
      ready: {kind: transform, label: Connect the model, detail: Keep parent and provider links}
      error: {kind: stop, label: Report the conflict, detail: Identify the component}
    edges:
      - [index, owners, IDs and parent links]
      - [owners, needs, Valid hierarchy]
      - [owners, error, Missing or circular owner]
      - [needs, error, Missing part or loop]
      - [needs, engine.graph.diagram, Resolved components]
      - [engine.graph.diagram, ready, Valid views]
      - [engine.graph.diagram, error, Broken flow]
    scenarios:
    - name: Missing provider
      given: A required component has been removed.
      expect: Report the broken reference and stop.
      path:
      - engine.reader
      - index
      - owners
      - needs
      - error
      - abort
      observed: The command named the missing provider.
    - name: Valid hierarchy
      given: All IDs resolve without a cycle.
      expect: Pass the linked components to the renderer.
      path:
      - engine.reader
      - index
      - owners
      - needs
      - engine.graph.diagram
      - ready
      - engine.render
      observed: The builder produced the page.
depends_on: [engine.graph.diagram]
code:
- src/graph.mjs
- tests/contracts.test.mjs
status: implemented
---

# Relationship checks

Ownership says where a part belongs. A requirement says which other part it relies on. Deleting the provider can break a consumer on a different branch.
