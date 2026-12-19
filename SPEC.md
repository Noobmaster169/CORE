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
    question: When will my project changes appear in the diagram?
    nodes:
      source: {at: [0, 0], label: Code & tests, detail: What the service does, kind: file}
      assistant: {at: [1, 0], label: Your coding agent, detail: Traces a real request, kind: actor}
      agent: {at: [2, 0], detail: Loaded when you type $core}
      git: {at: [0, 1], label: Git, detail: Finds files in the project, kind: actor}
      specs: {at: [1, 1], label: Component contracts, detail: Saved descriptions of parts, kind: file}
      run: {at: [2, 1], label: Build request, detail: Agent runs the view command}
      engine: {at: [1, 2], detail: Checks and draws the system}
      failure: {at: [0, 3], label: Build stops, detail: Old page stays on disk, kind: stop}
      page: {at: [1, 3], label: Saved diagram, detail: .core/index.html, kind: file}
      browser: {at: [2, 3], label: Your browser, detail: Opens the page offline, kind: actor}
    edges:
    - [source, assistant, read by]
    - [agent, assistant, guides the agent]
    - [assistant, specs, checked behavior]
    - [assistant, run, after saving, split]
    - [specs, engine, parts & connections]
    - [git, engine, file names, vh]
    - [run, engine, starts, vh]
    - [engine, failure, broken link or manual edit, split]
    - [engine, page, checks pass]
    - [page, browser, open or reload]
excluded:
- fixtures/**
- evaluation/**
- .agents/**
status: implemented
---

# CORE

The coding assistant follows the CORE skill to check the code and update the component contracts. The local builder turns those contracts into the saved page. The browser shows the resulting snapshot when you open or reload it.
