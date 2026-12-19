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
  - A different personal skill is preserved. With --upgrade an existing CORE installation moves to a backup before replacement.
  - If the project inventory is unavailable, discovery stops. Help still works because it is handled first.
  acceptance_criteria:
  - A personal installation can generate a diagram without installing any runtime or instructions in the target project.
  - Help is independent of the project model. The normal map uses declared components when present.
design:
  approach: A request for a component follows its parents and dependencies. A request for a page calls the publisher. Older projects without component declarations
    can use older reports.
  verification: Request help and then a map in a copy with a missing component.
  diagram:
    question: Which files can enter the build?
    context: Git supplies the inventory. If there is no checkout, the builder asks Git to apply ignore rules to the folder.
    direction: TB
    inputs:
      agent: select
    outputs:
      engine.reader: scope
    nodes:
      select: {kind: read, label: Locate the project, detail: Use the selected folder}
      git: {kind: read, label: Ask Git for paths, detail: Include eligible new files}
      scope: {kind: transform, label: Filter file names, detail: Skip secrets and build output}
      error: {kind: stop, label: Stop discovery, detail: Do not scan unfiltered}
    edges:
      - [select, git, Project folder]
      - [git, scope, Tracked and visible paths]
      - [git, error, Inventory unavailable]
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

# File discovery

The choice of command keeps a question about the system from inadvertently rewriting it.
