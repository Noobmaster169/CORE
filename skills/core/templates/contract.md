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

A component file such as builder/writer/SPEC.md can look like this.

~~~yaml
---
id: builder.writer
parent: builder
kind: component
contract:
  purpose: "Protect corrections when rebuilding the diagram."
  provides: ["Publish a page or report a conflict."]
  inputs: "Rendered page and current destination."
  outputs: "Replacement page or an error explaining the conflict."
  state: "The page persists until the next successful publication."
  error_behavior: ["A manual edit blocks replacement."]
  acceptance_criteria: ["After a conflict the edited page remains byte-identical."]
design:
  approach: "Compare the previous page to the fingerprint recorded when it was built."
  verification: "Edit a generated page and try to rebuild it."
  diagram:
    question: "Will the writer replace my changes?"
    nodes:
      saved: {at: [0, 0], label: Saved page, detail: Compare to last build, kind: file}
      modified: {at: [1, 0], label: "Edited?", kind: decision}
      stop: {at: [2, 0], label: Preserve edits, detail: Stop publication, kind: stop}
      builder.renderer: {at: [0, 1], detail: Prepare the new page}
      write: {at: [1, 1], label: Replace the page}
      result: {at: [2, 1], label: New diagram, kind: file}
    edges:
      - [saved, modified, content]
      - [modified, stop, "yes"]
      - [modified, write, "no"]
      - [builder.renderer, write, new content]
      - [write, result, save]
depends_on: [builder.renderer]
code: ["src/writer.js", "tests/writer.test.js"]
status: implemented
---
# Page writer

An automatic refresh must give the author a chance to recover corrections.
~~~

## Draw every level

Use kind system, a null parent and the product's external actors at the
root. Record its containers in design.children. Add design.diagram to
the same design section at each level, including the leaves. This is a
CORE extension of SGE. Preserve a native project's fields and vocabulary.

- Ask one question the reader can answer from that drawing.
- Include each direct child using its exact component ID as the node key.
  The renderer takes the title from that contract and makes the box a
  link to its diagram. You can also refer to a real part on another branch.
  In the example, builder.renderer must exist in the project.
- For actors, files, decisions, outcomes and operations within this view,
  use local keys distinct from project IDs. Give each a short label. Use
  kind actor, file, decision, stop or action. A brief detail is optional.
  Keep titles under about 24 characters and details under 31.
- Place boxes with at, written as [column, row] starting at [0, 0] in the
  upper left. Prefer two or three columns and a few rows. If a drawing
  grows too dense, find a responsibility that warrants its own diagram.
- Write edges as [from, to, caption]. Name the data or branch condition
  in a few words. Keep paths clear of boxes and other labels. For diagonal
  paths add a fourth field. Use vh for vertical then horizontal, hv for the
  reverse, or split to turn between adjacent rows. Quote any YAML label
  containing special punctuation.
- Connect all boxes. Draw what happens when a rule fails and where the data
  ends up. Carry the same names and promises across levels. A drawing
  should explain the behavior without prose panels or a list of files.

Run validate and view after editing. Trace both outcomes in the browser.
The validator catches structural errors. Check the meaning and readability
of each drawing yourself.
