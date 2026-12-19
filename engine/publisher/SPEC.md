---
id: engine.publisher
parent: engine
kind: component
contract:
  purpose: Decides whether the newly built diagram can replace the saved page.
  provides: [One offline diagram or a reason the old page was preserved.]
  inputs: A checked model and any existing page.
  outputs: The address of .core/index.html on success.
  state: The first line of the page carries a fingerprint, a value calculated from the contents the program wrote.
  error_behavior:
  - An edited page stops publication. An unchanged build skips the write.
  acceptance_criteria:
  - An edited page survives even when its source contract has changed.
design:
  approach: Publication renders the checked model and calls generated in src/core.mjs. The guard fingerprints the old page body and compares it with the first-line marker. A mismatch blocks the write before the new and old bytes are compared.
  verification: Change a diagram question and rebuild in a temporary project. Repeat after editing the generated page and check that the saved bytes are preserved.
  diagram:
    question: What happens if I edit the saved page?
    context: Each saved page carries a fingerprint calculated from its contents. A change to the HTML breaks the match and blocks replacement.
    direction: TB
    inputs:
      engine.render: exists
    outputs:
      page: finish
      abort: protect
    nodes:
      exists: {kind: decision, label: 'Page already exists?', detail: Look for .core/index.html}
      previous: {kind: store, label: Previous page, detail: Body and saved fingerprint}
      match: {kind: decision, label: 'Does the body match?', detail: Recalculate the fingerprint}
      protect: {kind: stop, label: Preserve manual edits, detail: Report the conflict}
      diff: {kind: decision, label: 'New or changed?', detail: Compare new and saved bytes}
      write: {kind: write, label: Save the new page, detail: Replace from a temporary file}
      finish: {kind: display, label: Return the link, detail: Open in browser if requested}
    edges:
      - [exists, previous, 'Yes, read the saved page']
      - [exists, diff, No current page]
      - [previous, match, Body and fingerprint]
      - [match, protect, Mismatch]
      - [match, diff, Intact]
      - [diff, write, Yes]
      - [diff, finish, 'Same, skip the write']
      - [write, finish, Saved]
    scenarios:
    - name: First build
      given: No previous page.
      expect: Create the diagram.
      path:
      - engine.render
      - exists
      - diff
      - write
      - finish
      - page
      observed: The page was created.
    - name: Manual edit
      given: The saved body no longer matches its fingerprint.
      expect: Keep the edited page.
      path:
      - engine.render
      - exists
      - previous
      - match
      - protect
      - abort
      observed: Replacement was blocked.
    - name: Changed contract
      given: New page contents and an intact saved copy.
      expect: Replace the page.
      path:
      - engine.render
      - exists
      - previous
      - match
      - diff
      - write
      - finish
      - page
      observed: The new diagram appeared.
    - name: No changes
      given: The old and new pages are identical.
      expect: Skip the write.
      path:
      - engine.render
      - exists
      - previous
      - match
      - diff
      - finish
      - page
      observed: The modification time stayed the same.
depends_on:
- engine.render.layout
code:
- src/publish.mjs
- tests/system.test.mjs
status: implemented
---

# Publication

A rebuild should preserve a person's correction long enough to move it into the contract.
