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
design:
  approach: The renderer creates one embedded vector drawing per component. Local links select which drawing the browser shows.
  verification: Disconnect from the network, choose a nested component and return to its parent.
  children:
  - engine.render.layout
  - engine.render.svg
  runtime: Inside the local command
  diagram:
    question: How does a component open into another diagram?
    nodes:
      graph: {at: [0, 0], label: Verified connections, detail: Owners and dependencies, kind: file}
      engine.render.layout: {at: [1, 0], detail: Choose each part’s diagram}
      engine.render.svg: {at: [2, 0], detail: Draw shapes and arrows}
      read: {at: [0, 1], label: Select a dark box, detail: The address changes locally, kind: actor}
      target: {at: [1, 1], label: Show the linked view, detail: Keep a link to the parent}
      file: {at: [2, 1], label: One HTML file, detail: All diagrams embedded, kind: file}
    edges:
    - [graph, engine.render.layout, components]
    - [engine.render.layout, engine.render.svg, boxes and links]
    - [engine.render.svg, file, vector drawings]
    - [file, target, linked diagrams]
    - [read, target, box link]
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
