---
id: engine.render
parent: engine
kind: component
contract:
  purpose: Builds all levels of the diagram before saving the page.
  provides:
  - A navigable diagram that opens without a server.
  inputs: A checked model supplied by the local builder.
  outputs: A single HTML document containing linked vector diagrams.
  state: The open tab holds one snapshot. The selected part is encoded in the page address.
  error_behavior:
  - Later project edits remain invisible until the page is rebuilt and reloaded.
  acceptance_criteria:
  - The diagram opens and changes levels without a server.
  - Opening Trace the request keeps both inputs and Check the change outside its named frame.
design:
  approach: The renderer embeds one drawing per component. A named frame separates the component's operations from its neighbors. Each view scrolls independently.
  verification: Open Trace the request, identify its three operations and collapse it. Return from Publication after selecting Manual edit in the parent.
  children:
  - engine.render.layout
  - engine.render.svg
  runtime: Inside the local command
  diagram:
    question: How do I know what belongs to the box I opened?
    context: Each drawing keeps the component's name and puts its own operations inside the frame. Grey boxes show its neighbors.
    direction: TB
    inputs:
      engine.graph: engine.render.layout
    outputs:
      engine.publisher: embed
    nodes:
      engine.render.layout: {kind: read, detail: Choose the component flow}
      engine.render.svg: {kind: transform, detail: Frame the local operations}
      embed: {kind: write, label: Assemble the page, detail: Embed diagrams and links}
    edges:
      - [engine.render.layout, engine.render.svg, 'Nodes, roles and transfers']
      - [engine.render.svg, embed, One drawing per part]
depends_on:
- engine.render.layout
code:
- src/system.mjs
- src/diagram.mjs
- tests/explorer.py
- tests/diagram.test.mjs
status: implemented
---

# Diagram renderer

You can examine the architecture after the coding session ends, even on a computer without the project tools.
