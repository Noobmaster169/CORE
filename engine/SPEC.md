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
    question: What happens when the agent builds the diagram?
    nodes:
      git: {at: [0, 0], label: Git, detail: Eligible project paths, kind: actor}
      engine.command: {at: [1, 0], detail: Handle the view command}
      engine.compatibility: {at: [2, 0], detail: Read older projects}
      engine.reader: {at: [1, 1], detail: Read SPEC.md files}
      invalid: {at: [0, 2], label: Invalid model, detail: Any old page stays on disk, kind: stop}
      engine.graph: {at: [1, 2], detail: Check who owns or needs what}
      engine.render: {at: [2, 2], detail: Draw each part and its links}
      files: {at: [0, 3], label: Saved diagram, detail: .core/index.html, kind: file}
      engine.publisher: {at: [1, 3], detail: Protect manual edits}
      protected: {at: [2, 3], label: Build stops, detail: Edited page stays on disk, kind: stop}
    edges:
    - [engine.command, git, ask for files]
    - [git, engine.reader, file names, vh]
    - [engine.command, engine.reader, project folder]
    - [engine.reader, engine.compatibility, no contracts, hv]
    - [engine.reader, engine.graph, parts & connections]
    - [engine.graph, invalid, invalid relationships]
    - [engine.graph, engine.render, checked parts]
    - [engine.render, engine.publisher, new HTML, split]
    - [engine.publisher, files, save or reuse]
    - [engine.publisher, protected, saved page was edited]
depends_on: []
code:
- core
- src/core.mjs
- tests/*.test.mjs
status: implemented
---

# Diagram builder

Separating interpretation from mechanical checks lets you rebuild the map without contacting a model.
