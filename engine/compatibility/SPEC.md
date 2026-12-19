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
    question: What if there are no component contracts?
    context: Older projects can contain a saved overview or a walkthrough. These do not establish a component hierarchy.
    direction: TB
    inputs:
      engine.reader: find
    outputs:
      legacy: build
    nodes:
      find: {kind: read, label: Read earlier data, detail: Look for an overview or design}
      available: {kind: decision, label: 'Anything to display?', detail: Check the older formats}
      build: {kind: transform, label: Rebuild the old view, detail: Use the existing format}
      stop: {kind: stop, label: No page to show, detail: Ask for a system diagram}
    edges:
      - [find, available, Saved material]
      - [available, build, Overview or walkthrough]
      - [available, stop, Neither exists]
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
