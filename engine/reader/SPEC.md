---
id: engine.reader
parent: engine
kind: component
contract:
  purpose: Recognizes the structured description of each part.
  provides:
  - A list of component identities, promises and declared relationships.
  inputs: Eligible project specifications and shared architecture rules.
  outputs: A list of component identities, promises and declared relationships.
  state: Reads the original files without rewriting them.
  error_behavior:
  - Malformed declarations stop the build. Ordinary prose without component metadata cannot define an owner.
  acceptance_criteria:
  - A renamed heading preserves the identity and its links.
design:
  approach: The beginning of a specification holds named fields. The reader extracts those fields and keeps the explanation below them as the reason for the
    design.
  verification: Load a renamed component and inspect its consumers.
  diagram:
    question: Which project files define a component?
    nodes:
      input: {at: [0, 0], label: Project files, detail: From Git, kind: file}
      read: {at: [1, 0], label: Open each SPEC.md, detail: Read the top section}
      bad: {at: [2, 0], label: Stop the build, detail: Identify the invalid file, kind: stop}
      ignore: {at: [0, 1], label: Ordinary prose, detail: Creates no component}
      meta: {at: [1, 1], label: 'Part declared?', detail: Check identity and kind, kind: decision}
      record: {at: [2, 1], label: Component record, detail: 'Owner, rules, dependencies', kind: file}
      owners: {at: [0, 2], label: Check source owners, detail: Reject conflicting claims}
      engine.graph: {at: [1, 2], detail: Validate the hierarchy}
      rules: {at: [2, 2], label: Shared constraints, detail: ARCHITECTURE.md, kind: file}
    edges:
    - [input, read, file names]
    - [read, meta, header fields]
    - [read, bad, malformed header]
    - [meta, ignore, 'no']
    - [meta, record, 'yes']
    - [record, engine.graph, parts, split]
    - [rules, engine.graph, shared rules]
    - [engine.graph, owners, owner hierarchy]
depends_on:
- engine.graph
code:
- src/contracts.mjs
- src/vendor/js-yaml.cjs
status: implemented
---

# Contract reader

A heading can change without changing what depends on the component. The permanent identity keeps references intact.
