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
    question: Can a rebuild overwrite a manual edit?
    nodes:
      page: {at: [0, 0], label: New diagram, detail: Prepared in memory, kind: file}
      guard: {at: [1, 0], label: 'Page already exists?', detail: Check .core/index.html, kind: decision}
      create: {at: [2, 0], label: Save the first page, detail: Record its fingerprint, kind: file}
      old: {at: [0, 1], label: Existing page, detail: Body and saved fingerprint, kind: file}
      edited: {at: [1, 1], label: 'Fingerprint matches?', detail: Recompute from the body, kind: decision}
      refuse: {at: [2, 1], label: Keep the edited page, detail: Report the conflict, kind: stop}
      skip: {at: [0, 2], label: Skip the write, detail: Current page is up to date}
      differs: {at: [1, 2], label: 'New diagram differs?', detail: Compare the two pages, kind: decision}
      replace: {at: [2, 2], label: Replace the page, detail: Reload to see the change, kind: file}
    edges:
    - [page, guard, ready to save]
    - [guard, create, 'no']
    - [guard, edited, 'yes']
    - [old, edited, marker and body]
    - [edited, refuse, 'no']
    - [edited, differs, 'yes']
    - [differs, skip, 'no']
    - [differs, replace, 'yes']
depends_on:
- engine.render.layout
code:
- src/publish.mjs
- tests/system.test.mjs
status: implemented
---

# Publication

A rebuild should preserve a person's correction long enough to move it into the contract.
