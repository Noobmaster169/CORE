---
id: core
kind: system
parent: null
contract:
  purpose: Type $core in a project. The coding agent traces its behavior and runs the included builder to create connected diagrams that open offline.
  external_actors:
  - A developer working with a coding assistant.
  external_systems:
  - Coding assistant
  - Git
  - Browser
  inputs: Your question, the current implementation and the promises the project has already made.
  outputs: An offline diagram with deeper views of decisions, failure paths and stored data.
  state: The project keeps the contracts. The browser gets a separate snapshot that can be rebuilt.
  error_behavior: If the contracts disagree about ownership, the builder reports the conflict. The last page remains on disk and may be outdated.
  acceptance_criteria:
  - A reader can follow the owner of a decision to its dependents and predict a failure without opening source files.
design:
  name: CORE
  children:
  - agent
  - engine
  constraints: ARCHITECTURE.md
  approach: The personal skill supplies the instructions and builder. The agent maintains project-specific contracts and runs the builder against the current repository. The browser opens the saved page.
  verification: Change one dependency in a copy and compare the next build with the page already open.
  diagram:
    question: How does $core turn a project into a diagram?
    context: The agent traces a request through the code. The builder draws what the agent saves.
    direction: TB
    nodes:
      request: {kind: actor, label: Your coding agent, detail: You type $core in chat}
      source: {kind: file, label: Project code, detail: Current behavior and rules}
      agent: {kind: read, detail: Guides the investigation}
      specs: {kind: store, label: Component contracts, detail: One SPEC.md per part}
      engine: {kind: transform, detail: Checks and draws the flow}
      failure: {kind: stop, label: Build stops, detail: Old page stays on disk}
      page: {kind: file, label: Saved diagram, detail: .core/index.html}
      browser: {kind: display, label: Your browser, detail: Open or reload the page}
    edges:
      - [request, agent, Diagram request]
      - [source, agent, Code and agreed rules]
      - [agent, specs, 'Owners, data and rules']
      - [agent, engine, Build in project folder]
      - [specs, engine, Saved descriptions]
      - [engine, failure, Conflict or invalid data]
      - [engine, page, Page ready to open]
      - [page, browser, Offline diagram]
excluded:
- fixtures/**
- evaluation/**
- .agents/**
status: implemented
---

# CORE

The coding assistant follows the CORE skill to check the code and update the component contracts. The local builder turns those contracts into the saved page. The browser shows the resulting snapshot when you open or reload it.
