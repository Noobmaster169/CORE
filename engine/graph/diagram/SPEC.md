---
id: engine.graph.diagram
parent: engine.graph
kind: component
contract:
  purpose: Check that a drawing accounts for its parts and connects them before replacing the old page.
  provides: [A structurally checked drawing or an explanation of the broken connection.]
  inputs: One component's diagram, the project IDs and the component's children.
  outputs: Permission to draw or a build error identifying the diagram.
  state: "Keeps track of neighbors and parent exchanges during validation."
  error_behavior: ["Missing children, disconnected drawings and broken boundary connections stop publication."]
  acceptance_criteria: [A missing connection to a parent input leaves the last saved diagram intact.]
design:
  approach: "Resolve inherited transfers, verify endpoint identities and confirm each scenario follows a real directed path."
  verification: "Remove an input mapping or reverse a scenario step and check that the previous page survives."
  diagram:
    question: Does each view tell the same story as its parent?
    context: A component must account for each incoming and outgoing arrow. Scenarios can only follow connections that exist.
    direction: TB
    inputs:
      needs: match
    outputs:
      ready: paths
      error: reject
    nodes:
      match: {kind: decision, label: 'Do the boundaries match?', detail: Check parent inputs and outputs}
      linked: {kind: decision, label: 'Is everything connected?', detail: Find missing or isolated parts}
      paths: {kind: decision, label: 'Are the routes possible?', detail: Follow each scenario in order}
      reject: {kind: stop, label: Reject the drawing, detail: Name the conflicting link}
    edges:
      - [match, linked, Same transfers]
      - [match, reject, Missing entry or exit]
      - [linked, paths, Connected view]
      - [linked, reject, Missing or isolated box]
      - [paths, reject, Impossible route]
    scenarios:
      - name: Missing input
        given: A parent sends data the child never receives.
        expect: Reject the view and identify the missing input.
        path: [needs, match, reject, error]
        observed: The builder named the missing input and kept the previous page.
      - name: Impossible route
        given: A scenario goes against a one-way arrow.
        expect: Reject the scenario before publishing.
        path: [needs, match, linked, paths, reject, error]
        observed: The builder rejected the reversed step and kept the previous page.
      - name: Complete path
        given: All boundary connections and scenario steps exist.
        expect: Pass the checked drawing back to the builder.
        path: [needs, match, linked, paths, ready]
        observed: The complete diagram was saved.
depends_on: []
code: [src/check-diagram.mjs]
status: implemented
---

# Diagram checks

A structural check catches a missing route. Comparing the diagram with the project establishes what actually travels along that route.
