---
id: agent
parent: core
kind: container
contract:
  purpose: Turns a request for $core into an investigation and a completed system diagram of the open project.
  provides:
  - Checked component contracts, diagrams and a link to the offline page.
  inputs: Your question, the project and its agreed behavior.
  outputs: Checked component contracts, diagrams and a link to the offline page.
  state: The project keeps the contracts after the chat ends. The conversation itself is not required.
  error_behavior:
  - If the intended rule conflicts with current behavior, show both and ask the developer to settle the choice.
  acceptance_criteria:
  - The explanation predicts two different outcomes and identifies the responsible part.
design:
  approach: Codex discovers the personal skill from the user profile. It reads the project and runs the supplied builder in that project without a local installation.
  verification: Ask for $core in a clean project. Confirm the diagram opens and the repository instructions are unchanged.
  children:
  - agent.investigate
  - agent.change
  runtime: Guidance loaded by a coding assistant
  diagram:
    question: How does the agent find the parts of a service?
    nodes:
      request: {at: [0, 0], label: Type $core, detail: In an open Codex project, kind: actor}
      agent.investigate: {at: [1, 0], detail: Trace the real request}
      evidence: {at: [2, 0], label: Code & checks, detail: 'Callers, data and outcomes', kind: file}
      choice: {at: [1, 1], label: 'Does the code match?', detail: Compare intent with behavior, kind: decision}
      conflict: {at: [0, 2], label: Explain the difference, detail: Keep the intended rule, kind: stop}
      agent.change: {at: [1, 2], detail: Check affected parts}
      record: {at: [2, 2], label: Component contract, detail: 'Owner, rule and dependencies', kind: file}
      engine: {at: [1, 3], detail: Check the saved connections}
      page: {at: [0, 3], label: Link to diagram, detail: Open .core/index.html, kind: file}
    edges:
    - [request, agent.investigate, starts a trace]
    - [evidence, agent.investigate, provides evidence]
    - [agent.investigate, choice, observed outcome]
    - [choice, conflict, 'no', hv]
    - [choice, agent.change, 'yes']
    - [conflict, agent.change, owner decides]
    - [agent.change, record, save the rule]
    - [record, engine, parts and rules, vh]
    - [engine, page, build succeeds]
depends_on:
- engine
code:
- skills/core/**
- src/workflow.md
- AGENTS.md
- tests/discovery.py
status: implemented
---

# CORE skill

Only a reader of the actual behavior can establish meaning. A file scanner cannot tell why two parts share data.
