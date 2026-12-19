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
    question: How does a file become a component?
    context: The reader looks at the structured header of each SPEC.md. The ID keeps references stable when the display name changes.
    direction: TB
    inputs:
      engine.command: pick
      specs: pick
    outputs:
      engine.graph: collect
      engine.compatibility: collect
    nodes:
      pick: {kind: read, label: Read specifications, detail: Find SPEC.md and shared rules}
      parse: {kind: transform, label: Parse the header, detail: 'Read ID, owner and promise'}
      bad: {kind: stop, label: Reject malformed data, detail: Identify the broken file}
      collect: {kind: decision, label: 'Any parts declared?', detail: Ignore ordinary prose}
    edges:
      - [pick, parse, File contents]
      - [parse, bad, Invalid header]
      - [parse, collect, Recognized records]
depends_on:
- engine.graph
code:
- src/contracts.mjs
- src/vendor/js-yaml.cjs
status: implemented
---

# Contract reader

A heading can change without changing what depends on the component. The permanent identity keeps references intact.
