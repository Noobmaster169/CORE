---
id: engine.graph.diagram
parent: engine.graph
kind: component
contract:
  purpose: Check that a drawing accounts for its parts and connects them before replacing the old page.
  provides: [A structurally checked drawing or an explanation of the broken connection.]
  inputs: One component's diagram, the project IDs and the component's children.
  outputs: Permission to draw or a build error identifying the diagram.
  state: Keeps a table of occupied cells and neighbors during the check.
  error_behavior: ["A missing child, a disconnected drawing or a line through a box stops publication."]
  acceptance_criteria: [An arrow through a third box leaves the last saved diagram intact.]
design:
  approach: Match boxes to component IDs and check the cells along each line. Follow connections in either direction from one box to find disconnected pieces.
  verification: Move a box into the path of an arrow and run view on the modified project.
  diagram:
    question: What makes a drawing fail validation?
    nodes:
      input: {at: [0, 0], label: One diagram, detail: Boxes and labeled arrows, kind: file}
      parts: {at: [1, 0], label: 'All children shown?', detail: Match by component ID, kind: decision}
      missing: {at: [2, 0], label: Reject the diagram, detail: Name the missing part, kind: stop}
      collision: {at: [0, 1], label: Reject the layout, detail: Name the blocked path, kind: stop}
      path: {at: [1, 1], label: 'Paths clear?', detail: Check for boxes in the way, kind: decision}
      walk: {at: [2, 1], label: Follow the links, detail: Walk in either direction}
      pass: {at: [0, 2], label: Accept the drawing, detail: Meaning still needs review, kind: file}
      all: {at: [1, 2], label: 'All boxes reached?', detail: Start at the first arrow, kind: decision}
      island: {at: [2, 2], label: Reject the drawing, detail: Name a disconnected box, kind: stop}
    edges:
      - [input, parts, child IDs]
      - [parts, missing, 'no']
      - [parts, path, 'yes']
      - [path, collision, 'no']
      - [path, walk, 'yes']
      - [walk, all, visited boxes, split]
      - [all, pass, 'yes']
      - [all, island, 'no']
depends_on: []
code: [src/check-diagram.mjs]
status: implemented
---

# Diagram checks

A build can catch a missing link or a blocked path. Only a comparison with the running service can tell whether an arrow carries the right information.
