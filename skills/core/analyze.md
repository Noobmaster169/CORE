# Draw the service hierarchy

Start with a question a new user of this service could ask. Pick one concrete
piece of data and follow it from the first request to the visible result.
Where is it fetched? What validates or calculates it? Who writes it? Where
does it live, for how long, and who reads it next? Include only operations
that actually occur. A read-only request may never touch a store.

Identify the programs and stores that run independently. Within each program,
give decisions to the parts that own them. A directory, a tool or a development
task is insufficient evidence of a runtime component. Distinguish a production
job from a test of that job. Keep fixtures, test runners and setup steps outside
the service flow. Use them as evidence for the component's scenarios.

Draw the parent first. Name the data or condition on every arrow. Open a
component by following the same input through its own decisions to the
same outputs. Include the operation that makes the decision, what changes
on success and what survives rejection. Use inputs and outputs in the
[contract template](templates/contract.md) to inherit each exchange.
A component's context sentence should explain what it contributes to this
particular request. Define unfamiliar terms where the reader first sees them.
Open a box marked +. Check that its named frame encloses just the behavior
it owns. A caller, source or recipient inherited from the parent belongs
outside. Follow one arrow across the frame and collapse it using the −.

Choose a direction that makes the primary route clear. Let long chains run
down or across and let branches diverge. Never impose a fixed number of rows,
columns or components. Use role shapes and short labels. Inspect the actual
drawing for crossed arrows, misleading merges, clipped labels and awkward
navigation. Split a busy diagram at a real responsibility boundary.

For each consequential decision, follow a normal case and the closest
different outcome. Keep the expectation separate from observed evidence.
Explain discrepancies and identify uncovered paths. Do not silently revise
approved intent to match the implementation.

Use the workflow located through SKILL.md. For an explicit read-only request,
draw the relevant paths in chat. For a saved diagram, give the reader one
link and the path through the drawing that answers the original question.
