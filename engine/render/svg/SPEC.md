---
id: engine.render.svg
parent: engine.render
kind: component
contract:
  purpose: Transforms a diagram into vector shapes, labels and links.
  provides:
  - Shapes with readable labels, directed arrows and links to the next level.
  inputs: Grid positions, labels and endpoints.
  outputs: One drawing embedded in the generated page.
  state: No persistent state.
  error_behavior:
  - A broken endpoint must be fixed before drawing.
  acceptance_criteria:
  - Labels are readable and arrows terminate at the correct part.
design:
  approach: Resolve grid positions into coordinates. Draw the arrows first so they finish at the node boundaries. Wrap labels and link components to their own
    view.
  verification: Render the diagram at several sizes and follow its links.
  diagram:
    question: How does the builder draw an arrow between parts?
    nodes:
      nodes: {at: [0, 0], label: Boxes, detail: Positions and labels, kind: file}
      positions: {at: [1, 0], label: Place each shape, detail: Compute its boundaries}
      edges: {at: [2, 0], label: Arrows, detail: 'From, to and what moves', kind: file}
      links: {at: [0, 1], label: Link component boxes, detail: Open deeper diagrams}
      route: {at: [1, 1], label: Route the lines, detail: End at the box boundary}
      image: {at: [0, 2], label: Vector drawing, detail: Scales with the browser, kind: file}
    edges:
    - [nodes, positions, coordinates]
    - [positions, route, box boundaries]
    - [edges, route, direction, vh]
    - [route, links, paths]
    - [links, image, shapes and links]
depends_on: []
code:
- src/diagram.mjs
status: implemented
---

# Vector drawing

Vector drawings stay sharp when zoomed and need no external resources.
