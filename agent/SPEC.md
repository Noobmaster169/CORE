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
    question: What does the agent record about a request?
    context: The skill tells the agent how to find the rule that changes the result. Each decision belongs to one part.
    direction: TB
    inputs:
      request: agent.investigate
      source: agent.investigate
    outputs:
      specs: save
      engine: save
    nodes:
      agent.investigate: {kind: read, detail: Follow a real input}
      agent.change: {kind: decision, detail: Check the impact on callers}
      mismatch: {kind: stop, label: Flag the disagreement, detail: Retain the approved rule}
      save: {kind: write, label: Record the flow, detail: Update the owning contract}
    edges:
      - [agent.investigate, agent.change, Observed input and result]
      - [agent.change, save, Agreed behavior]
      - [agent.change, mismatch, Intent and behavior differ]
      - [mismatch, save, Record both until resolved]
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
