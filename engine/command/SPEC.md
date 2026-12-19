---
id: engine.command
parent: engine
kind: component
contract:
  purpose: Selects the work to perform and limits what can be read or written.
  provides:
  - A terminal answer, a setup preview or a request to publish the diagram.
  inputs: A command and a project folder.
  outputs: A terminal answer, a setup preview or a request to publish the diagram.
  state: install-skill places the builder and instructions in the personal Codex skills directory. Project installation is optional. Ordinary reads leave the project alone.
  error_behavior:
  - If the project inventory is unavailable, discovery stops. Help still works because it is handled first.
  acceptance_criteria:
  - A personal installation can generate a diagram without installing any runtime or instructions in the target project.
  - Help is independent of the project model. The normal map uses declared components when present.
design:
  approach: A request for a component follows its parents and dependencies. A request for a page calls the publisher. Older projects without component declarations
    can use older reports.
  verification: Request help and then a map in a copy with a missing component.
  diagram:
    question: Which requests can change the diagram?
    nodes:
      request: {at: [0, 0], label: Terminal request, detail: ./core and its arguments, kind: actor}
      early: {at: [1, 0], label: 'Help or version?', detail: Check before scanning, kind: decision}
      usage: {at: [2, 0], label: Print and exit, detail: No scan required}
      fail: {at: [0, 1], label: Stop discovery, detail: Skip files if Git fails, kind: stop}
      git: {at: [1, 1], label: Ask Git for file names, detail: Apply project exclusions}
      model: {at: [2, 1], label: Load the project, detail: Check the contracts}
      read: {at: [0, 2], label: Read only, detail: Print the answer and exit}
      write: {at: [1, 2], label: 'Build requested?', detail: view or analyze, kind: decision}
      publish: {at: [2, 2], label: Prepare the diagram, detail: Dry run leaves files alone}
    edges:
    - [request, early, arguments]
    - [early, usage, 'yes']
    - [early, git, view or read request]
    - [git, model, file list]
    - [git, fail, Git fails]
    - [model, write, checked parts, split]
    - [write, read, 'no']
    - [write, publish, 'yes']
depends_on:
- engine.reader
- engine.graph
- engine.publisher
- engine.compatibility
- engine.render.layout
code:
- core
- src/core.mjs
- tests/cli.test.mjs
- tests/package.sh
status: implemented
---

# Command routing

The choice of command keeps a question about the system from inadvertently rewriting it.
