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
  - Parent inputs and outputs remain outside the component. Its name stays clear of the incoming arrows.
design:
  approach: The checker marks inherited boxes. Dagre groups them separately from the local steps. The renderer places the component name on the border between the data paths.
  verification: Check single and multiple inputs, a returning caller, long titles and both drawing directions. Open the component and use its name to collapse it.
  diagram:
    question: Which boxes go inside the frame?
    context: A parent supplies the neighboring boxes. The renderer groups the remaining steps and keeps the arrows connected across the border.
    direction: TB
    inputs:
      engine.render.layout: measure
    outputs:
      embed: draw
    nodes:
      measure: {kind: transform, label: Measure labels, detail: Allow room for each line}
      group: {kind: decision, label: 'Parent connections?', detail: Look for inherited boxes}
      separate: {kind: transform, label: Separate the neighbors, detail: Group local steps together}
      route: {kind: transform, label: Route the arrows, detail: Keep space for labels}
      draw: {kind: display, label: Draw the view, detail: Link the frame to its parent}
    edges:
      - [measure, group, Box and caption sizes]
      - [group, separate, Inputs or outputs]
      - [group, route, No frame needed]
      - [separate, route, Named frame and neighbors]
      - [route, draw, Labeled paths]
depends_on: []
code:
- src/diagram.mjs
- src/vendor/dagre.mjs
status: implemented
---

# Flow layout

Following transfers gives the drawing a natural direction. Longer paths can extend beyond the screen.
