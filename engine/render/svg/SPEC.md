---
id: engine.render.svg
parent: engine.render
kind: component
contract:
  purpose: Transforms a diagram into vector shapes, labels and links.
  provides:
  - Shapes with readable labels, directed arrows and links to the next level.
  inputs: Flow direction, labels, roles and directed connections.
  outputs: One drawing embedded in the generated page.
  state: No persistent state.
  error_behavior:
  - A broken endpoint must be fixed before drawing.
  acceptance_criteria:
  - Labels are readable and arrows terminate at the correct part.
design:
  approach: "Dagre ranks connected parts and routes arrows with label dimensions. The renderer creates linked SVG shapes."
  verification: Render the diagram at several sizes and follow its links.
  diagram:
    question: How do the arrows determine the layout?
    context: The drawing can grow down or across. The renderer reserves space for every label before it places the parts.
    direction: TB
    inputs:
      engine.render.layout: measure
    outputs:
      embed: draw
    nodes:
      measure: {kind: transform, label: Measure labels, detail: Allow room for each line}
      order: {kind: transform, label: Place connected parts, detail: Use the direction of travel}
      route: {kind: transform, label: Route the arrows, detail: Reserve space for captions}
      draw: {kind: display, label: Draw the view, detail: Use symbols for distinct roles}
    edges:
      - [measure, order, Box and caption sizes]
      - [order, route, Positions and boundaries]
      - [route, draw, Labeled paths]
depends_on: []
code:
- src/diagram.mjs
- src/vendor/dagre.mjs
status: implemented
---

# Flow layout

Following transfers gives the drawing a natural direction. Longer paths can extend beyond the screen.
