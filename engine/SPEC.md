---
id: engine
parent: core
kind: container
contract:
  purpose: Checks the structure and publishes one self-contained page.
  provides:
  - The system tree, focused component answers or an offline diagram.
  inputs: A request to inspect, validate or publish the project.
  outputs: The system tree, focused component answers or an offline diagram.
  state: Reads from the project each time. It has no database or background worker.
  error_behavior:
  - An invalid declaration stops the build. A protected output stops replacement.
  acceptance_criteria:
  - A missing dependency prevents a new page from replacing the old one.
design:
  approach: The command obtains eligible paths from Git. It reads contracts, checks their relationships, draws diagrams in memory and checks the destination before
    saving.
  verification: Compare the published bytes before and after an invalid rebuild.
  children:
  - engine.command
  - engine.reader
  - engine.graph
  - engine.render
  - engine.publisher
  - engine.compatibility
  runtime: Your computer
  diagram:
    question: When does the builder replace the diagram?
    context: The builder reads saved descriptions, resolves the links between parts and prepares a page before touching the previous copy.
    direction: TB
    inputs:
      agent: engine.command
      specs: engine.reader
    outputs:
      page: engine.publisher
      failure: abort
    nodes:
      engine.command: {kind: read, detail: Find the project files}
      engine.reader: {kind: read, detail: Extract parts and rules}
      engine.graph: {kind: decision, detail: Match owners and dependencies}
      engine.render: {kind: transform, detail: Draw a view for every part}
      engine.publisher: {kind: write, detail: Check the existing page}
      engine.compatibility: {kind: read, detail: Look for earlier project data}
      legacy: {kind: display, label: Earlier view, detail: Only for older projects}
      abort: {kind: stop, label: Keep the last page, detail: Report what blocked the build}
    edges:
      - [engine.command, engine.reader, Eligible file names]
      - [engine.reader, engine.graph, Component records]
      - [engine.reader, engine.compatibility, No component records]
      - [engine.compatibility, legacy, Earlier report if available]
      - [engine.graph, engine.render, Connected model]
      - [engine.graph, abort, Invalid relationship]
      - [engine.render, engine.publisher, New HTML page]
      - [engine.publisher, abort, Manual edit found]
    scenarios:
    - name: Refresh
      given: A contract changes and the saved page is intact.
      expect: Replace the page with the new diagram.
      path:
      - agent
      - engine.command
      - engine.reader
      - engine.graph
      - engine.render
      - engine.publisher
      - page
      observed: The updated question appeared.
    - name: Missing part
      given: A component requires an unknown ID.
      expect: Stop before rendering.
      path:
      - agent
      - engine.command
      - engine.reader
      - engine.graph
      - abort
      - failure
      observed: The saved file stayed unchanged.
    - name: Manual edit
      given: Someone edited the previous HTML.
      expect: Keep their correction.
      path:
      - agent
      - engine.command
      - engine.reader
      - engine.graph
      - engine.render
      - engine.publisher
      - abort
      - failure
      observed: The edited bytes survived.
depends_on: []
code:
- core
- src/core.mjs
- tests/*.test.mjs
status: implemented
---

# Diagram builder

Separating interpretation from mechanical checks lets you rebuild the map without contacting a model.
