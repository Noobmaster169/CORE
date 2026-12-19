# 007 · Can a fresh agent explain the whole service?

## Developer feedback

The developer asked for a fresh reading after removing .core, an explicit
service hierarchy, instructions for seeing it and in-depth explanations
that assume no prior knowledge. The previous first screen taught one
command. It didn't show how the service fit together.

## Interpretation and change

I moved the previous .core outside the repository before starting an agent
with no inherited conversation. The [previous notes and reviews](previous-notes.tar.gz)
are archived separately. The previous diagram is [test data](../../../tests/fixtures/walkthroughs.json).
The new agent had the normal project code, contracts and instructions.
It was asked to write [the overview](../../../.core/notes/overview.md).
I reviewed the draft and requested a clearer opening and an explanation
of setup. This was a fresh reading with editorial feedback.

The [agent instructions](../../../skills/core/analyze.md) now call for an
explanation from purpose to responsibilities and smaller decisions. Each
heading in the answer also supplies navigation in the [browser page](../../../.core/index.html).
Changing the note changes both views on regeneration. The renderer cannot
tell whether the hierarchy is accurate. A scan cannot replace investigation.

## Executed checks

With .core absent the program offered an agent question and refused to
publish a hierarchy from filenames. A temporary project with one overview
produced the hierarchy without a separate design. The command tests covered
an edited page, an ambiguous citation, changed evidence and unsafe markup.
Product, isolated fixture, package, skill discovery and archived input
checks passed. The browser environment blocked Chromium launch. I checked
the static layout with WebKit at desktop and mobile sizes and checked
navigation targets separately. Older interactive diagrams ran against a
simulated document in a temporary project.

The developer's assessment of the new explanation remains open.
