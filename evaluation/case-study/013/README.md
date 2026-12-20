# 013 · What did I open?

## Developer feedback

The developer could follow the visual flow but lost track of which boxes
belonged to **Trace the request** after opening it. The two inputs and
**Check the change** remained visible. It was hard to distinguish them
from the operations revealed by the click.

## Agent interpretation and decision

When the original box disappeared, its name survived only in the path at
the top of the page. The adjacent boxes looked much like the new ones.
Following the arrows required remembering the previous view.

Keep the immediate neighbors visible and turn the selected name into
the title of a frame. In this example **Your coding agent** and **Project
code** supply inputs. Only **Find the entry point**, **Follow the value**
and **Identify the owner** belong inside. The result crosses the border
to **Check the change**, which compares the result with the agreed rule.

I chose a focused drawing to keep unrelated branches out of the way. A
fully expanded canvas could keep distant branches visible but would move
them as each component grew. The focused drawing still changes views.
The **−** on the frame returns to the parent, which keeps its own scroll
position, scale and scenario. A **+** opens a child with a frame. An
**↗** follows a link to a related view.

The [checker](../../../src/check-diagram.mjs) identifies inherited boxes from
the parent exchanges. The [renderer](../../../src/diagram.mjs) uses those
identities to place neighbors outside and reserve space for the title
between arrows. The [page](../../../src/system.mjs) keeps each view in
its own scroll area. No new project fields or browser scripts are needed.
Legacy drawings without mapped exchanges retain plain navigation because
their grouping is unknown. Rebuilding with the preceding renderer restores
the previous presentation.

## Executed checks and limits

Agent self-review against the checked out v0.0.8 revision, 4b55fc3.

- Reproduced the missing boundary in the previous page. In the rebuilt
  diagram [the browser check](expansion.sh) opened Trace the request,
  checked the three internal operations and the three neighboring boxes,
  and followed the title back. A separate return from Publication
  retained the parent scroll offset and selected scenario.
- Qt WebKit checked all 13 frames, 71 links and 12 scenario selections
  at 390, 840 and 1360 pixels. The [layout tests](../../../tests/diagram.test.mjs)
  also checked horizontal and vertical flows, long titles, one-way transfers
  and a caller that both sends and receives data.
- The CLI, product suite, fixture check, packaged build, original study
  checks, skill validation and independent SGE comparison passed. Chromium
  stopped at startup when the sandbox denied a socket operation. The
  desktop opener returned the file address and Windows path.
- These checks establish the grouping and interactions for the tested
  layouts. The developer has yet to evaluate whether the remaining view
  change is comfortable.
