This repository coordinates CORE research and development. Apply CORE to CORE itself.
Start with SPEC.md and the relevant component contract. Open skills/core/SKILL.md
and the appropriate mode guide. For a bare $core invocation here use that source
skill to refresh the current diagram with ./core. Use the engineering guide for
deeper requirements.

Assume no prior project knowledge or familiarity with the tools. Give one
starting point. Use a real user question about the project itself. Explain
who makes the decision, which data moves and what would change the answer.
Keep examples from other domains, release details and test counts out of the
introduction. A sequence of steps does not establish who owns a responsibility.
Explain the problem and observable consequence
before introducing names, tools or test counts. Define unfamiliar terms where used.
For substantial choices, explain the mechanism, one nearby case, the rationale,
the enforcing source and what remains uncertain. Explain in depth by default. For a service overview follow skills/core/analyze.md.
The diagram is the product. Open each part into its own connected diagram,
down to the rules that change a result. Keep reports and lists off the page.
For a focused question explain the relevant branch. Respect requests for brevity.

The agent researches, implements, verifies and reviews its own work. The developer
judges the explanation and guides the project. Record consequential corrections
and their effects under evaluation/case-study. Separate developer feedback,
agent interpretation and executed checks. Never infer understanding from silence
or passing tests. Keep the project overview current when decisions change.

After verifying each completed change, commit your own work in this repository.
Keep unrelated edits and existing staged work out of the commit. Verify the
commit with git log and report its short hash. If the checkout blocks the
commit, say so explicitly. Push only when the developer asks.

For the synthetic example see fixtures/grid-replay/SPEC.md and DEVELOPMENT.md.
Keep it isolated from live systems. Preserve prior evidence and owner decisions.

Use CORE here through ./core status and ./core context <component-id>. Read
ARCHITECTURE.md and the SGE parent and dependency contracts. Maintain the
diagram through these contracts as explained in src/workflow.md. Never use
a prose outline as the service model. In this development repository substitute ./core
for node .core/core.mjs. Do not install a second copy into this source tree.
Run node --test tests/cli.test.mjs for the product and npm run check for the fixture.


<!-- CORE v1 -->
For repository explanations, design, implementation and review, read skills/core/SKILL.md and src/workflow.md.
Explain the user-visible consequence, the deciding rule and its limits. Preserve existing instructions and owner decisions.
<!-- /CORE -->
