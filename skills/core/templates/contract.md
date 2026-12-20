# Authoring a service map

Follow the [SGE node format](https://github.com/grabow/spec-growth-engine/blob/8e478c19f60f9dc0fc4224dc9ff9cdbe2c81573a/spec-growth-engine/SPEC-TEMPLATE.md).
Use a YAML header between two lines of three dashes in each SPEC.md.
A title below the header gives the human name. A short paragraph explains
why the boundary exists. Keep common constraints in ARCHITECTURE.md.

Each node has one parent. Follow the same hierarchy in the directories.
The system at the root has a null parent. A container directly below it
lists its components as children. A component can have subcomponents.
Each child appears exactly once, including when design.children is supplied.
Use IDs as permanent identities. Titles may change. Use root-relative code
globs for the part and its tests. The narrowest owner on one branch wins.
Name the actual providers in depends_on. Never turn a data loop into a
cycle of contract dependencies.

## Start with the data

Use a question, one context sentence and a connected drawing at every level.
Choose direction TB for top to bottom or LR for left to right. The builder
lays out each flow at its natural size. Omit coordinates and routing hints.

A component ID used as a node key inherits its title and opens its drawing.
Every direct child must appear. Give local operations unique keys and labels.
Choose a role with kind. Use actor for a person or outside service, file for
a document, store for persistent state, read for fetching, decision for a
branch, transform for calculation, write for mutation, display for a result
and stop for an unsuccessful outcome. Use action for other work.

For example, this parent design shows a writer receiving a rendered page.

~~~yaml
design:
  children: [builder.writer]
  diagram:
    question: How does a draft become the saved diagram?
    context: The writer protects changes made to the previous page.
    direction: LR
    nodes:
      draft: {kind: file, label: Rendered page}
      builder.writer: {kind: write, detail: Protect manual edits}
      page: {kind: store, label: Saved diagram}
      conflict: {kind: stop, label: Conflict}
    edges:
      - [draft, builder.writer, New HTML]
      - [builder.writer, page, Updated page]
      - [builder.writer, conflict, Manual edit]
~~~

The writer's diagram binds each adjacent parent key to the local box that
receives or produces that data. The builder adds the surrounding boxes and
the exact arrow captions. Do not repeat those boxes under nodes. Use the
same keys in scenario paths. Use an empty list for edges when the inherited
connections suffice.

~~~yaml
---
id: builder.writer
parent: builder
kind: component
contract:
  purpose: Preserve changes to an existing page.
  inputs: Rendered page and current destination.
  outputs: Updated page or conflict.
  state: The last saved page persists on disk.
  error_behavior: [A manual edit blocks replacement.]
  acceptance_criteria: [An edited page survives a rebuild.]
design:
  approach: Compare the existing file with the previous build before writing.
  diagram:
    question: Will the writer overwrite my correction?
    context: A manual change blocks publication until someone resolves it.
    inputs: {draft: check}
    outputs: {page: save, conflict: refuse}
    nodes:
      check: {kind: decision, label: "Manual edit?"}
      save: {kind: write, label: Replace the page}
      refuse: {kind: stop, label: Preserve the edits}
    edges:
      - [check, save, "No"]
      - [check, refuse, "Yes"]
    scenarios:
      - name: Clean page
        given: The old page is intact.
        expect: The new diagram replaces it.
        path: [draft, check, save, page]
      - name: Manual edit
        given: Someone changed the saved HTML.
        expect: The edited file survives.
        path: [draft, check, refuse, conflict]
code: ["src/writer.js", "tests/writer.test.js"]
status: implemented
---
# Page writer

An automatic refresh must preserve manual corrections.
~~~

In the writer view the frame encloses check, save and refuse. The builder
keeps draft, page and conflict outside. Duplicating a neighboring box
under a new local name would incorrectly put it inside the writer.

Each path follows real arrows in order. Use observed only for a concrete
result you checked. Remove stale observations when behavior changes. Omit
it when unverified. A coverage warning means no authored scenario follows
that branch. It says nothing about code coverage. Keep evidence and test
implementation out of the runtime nodes. Do not force a production service
to have the shape of this example.
