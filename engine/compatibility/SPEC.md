---
id: engine.compatibility
parent: engine
kind: component
contract:
  purpose: Keeps previously saved explanations and step-by-step diagrams readable.
  provides:
  - A text report or an older browser page.
  inputs: An older project with saved notes or an ordered walkthrough.
  outputs: A text report or an older browser page.
  state: Old notes, review records and diagrams stay separate from the component tree.
  error_behavior:
  - A changed citation can flag a note. It cannot establish who owns a part.
  acceptance_criteria:
  - Old walkthroughs still open when no system has been declared.
design:
  approach: When the system has no structured contracts the older commands can still read the earlier material. A real system model takes priority.
  verification: Use a temporary project containing only the previous walkthrough format.
  diagram:
    question: What if the project has no component contracts?
    nodes:
      request: {at: [0, 0], label: View requested}
      overview: {at: [1, 0], label: 'Saved overview?', detail: Check older project data, kind: decision}
      old: {at: [2, 0], label: Earlier reading page, detail: May also have a walkthrough, kind: file}
      stop: {at: [0, 1], label: No diagram to show, detail: Ask the agent to model it, kind: stop}
      design: {at: [1, 1], label: 'Old walkthrough?', detail: Look for design.json, kind: decision}
      legacy: {at: [2, 1], label: Walkthrough page, detail: Saved sequence of steps, kind: file}
    edges:
    - [request, overview, no contracts]
    - [overview, old, 'yes']
    - [overview, design, 'no']
    - [design, legacy, 'yes']
    - [design, stop, 'no']
depends_on: []
code:
- src/analysis.mjs
- src/overview.mjs
- src/explorer.html.template
- tests/interactions.test.mjs
- tests/walkthroughs.mjs
- tests/fixtures/**
status: implemented
---

# Older formats

Existing project evidence should survive adoption without being promoted into an architecture by guesswork.
