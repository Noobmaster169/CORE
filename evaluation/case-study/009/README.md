# 009 · Follow a decision through the diagram

## Developer feedback

The developer found the three top-level branches hard to read and questioned
their boundaries. Opening a branch exposed a list. The surrounding material
made the system harder to see. They asked for the diagram itself to explain
the service at every level.

## Agent interpretation and changes

I grouped the previous version by the three activities of writing, building
and reading. That hid where each activity runs. A coding assistant reads the
instructions outside the builder. The rendering code runs in the builder.
A browser opens the saved file. I moved the renderer under the builder and
kept the existing agent ID for the instructions distributed with CORE.
The [previous contracts and page](previous.tar.gz) preserve the earlier model.

Each component's design now carries a drawing using project IDs and local
operations. A dark box takes the reader into another drawing. Follow the
[system](core.jpg) into the [builder](engine.jpg) and then
[publication](engine.publisher.jpg) to see how a manual edit affects the
next rebuild. The [live document](../../../.core/index.html) contains all
three levels and their other branches.

The builder checks declared relationships and geometry. The agent still
has to investigate the meaning of a connection and decide where to draw it.
Projects with native contracts but no diagrams get only their recorded
relationships until the agent supplies the missing views. An existing text
guide is left alone. A fresh SGE build publishes only the diagram.

## Executed checks

- Compared the working files against a copy saved before the changes. This
  workspace has no usable Git history. Ran the product CLI and full Node
  suites, the fixture checks, installation and packaging, skill discovery
  and the original evidence check. All passed.
- Repeated [the SGE comparison](../008/check-sge.py) on CORE and the
  separate library example. It caught a rendering test assigned to the
  relationship checker. Moving the test to the layout component resolved
  the ownership mismatch. The final comparison agreed on 14 component
  records, 13 parent relationships and 14 requirements in CORE. All 13
  detected imports belonged to an owner or its declared dependency.
- Rebuilt the page byte for byte from a temporary copy of the specifications.
  A second build kept the file's timestamp. Changing the publication heading
  preserved its links. Changing its ID without updating users stopped the
  build and kept the old page. Editing that page by hand also blocked replacement.
- Chromium could not launch in the sandbox. Ran
  `bash evaluation/case-study/009/check-page.sh` with Qt WebKit instead.
  At three document widths the probe followed all 44 links and checked
  the bounds of 219 labels on 14 diagrams. Inspected the desktop views
  and the narrow overview with and without Fit diagram. On phones, fitting
  shows the whole layout at reduced size. Reading at full size requires panning.

The checks establish navigation and the tested behaviors. Whether the
drawings make the service understandable remains for the developer to judge.
