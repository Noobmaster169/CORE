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
    question: Who owns a part, and who needs it to work?
    nodes:
      input: {at: [0, 0], label: Component records, detail: Identify each part by ID, kind: file}
      owners: {at: [1, 0], label: 'Who owns each part?', detail: One parent per component}
      tree: {at: [2, 0], label: Ownership tree, detail: Publisher belongs to builder, kind: file}
      stop: {at: [0, 1], label: Stop the build, detail: Name the missing part, kind: stop}
      needs: {at: [1, 1], label: 'All providers found?', detail: Resolve each dependency, kind: decision}
      uses: {at: [2, 1], label: 'Who needs what?', detail: Publisher needs page layout}
      model: {at: [0, 3], label: Ready to draw, detail: Owner and user links saved, kind: file}
      cycle: {at: [1, 2], label: 'Dependency loop?', detail: A needs B and B needs A, kind: decision}
      invalid: {at: [2, 2], label: Stop the build, detail: Name the loop, kind: stop}
      engine.graph.diagram: {at: [1, 3], detail: Check boxes and arrows}
    edges:
    - [input, owners, parent IDs]
    - [owners, tree, parent links]
    - [tree, uses, same parts]
    - [uses, needs, required IDs]
    - [needs, stop, 'no']
    - [needs, cycle, 'yes']
    - [cycle, invalid, 'yes']
    - [cycle, engine.graph.diagram, 'no']
    - [engine.graph.diagram, model, valid diagrams]
depends_on: [engine.graph.diagram]
code:
- src/graph.mjs
- tests/contracts.test.mjs
status: implemented
---

# Relationship checks

Ownership says where a part belongs. A requirement says which other part it relies on. Deleting the provider can break a consumer on a different branch.
