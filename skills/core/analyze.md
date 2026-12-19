# Draw the service hierarchy

Assume the reader has never seen the service or its tools. Make the system
diagram the entire saved reading experience. Explain by going deeper into
the drawing. Keep summaries, code excerpts, file lists, panels and separate
walkthroughs out of it.

Start with a question someone using this project could ask. Trace real
inputs, calls, decisions, writes and readers through the implementation.
Check a nearby input that changes the outcome. Inspect the rules and tests.
Separate what actually runs from the intended design and flag conflicts.

Find the system boundary before naming the parts. Identify which programs
run independently, which stores survive them and which people and external
services interact with them. Place code called inside a process under that
process. Distinguish instructions from the actor that follows them. Never
pick a fixed number of boxes or make a component for every folder.

Draw one connected view at a time. At the top show what enters the system,
what transforms it, where state lives and who sees the result. Use short
labels that say what moves or which condition was met. For each part,
draw its actual internal connections. Follow a decision to both outcomes.
Show the old and new state when that difference matters. At the deepest
level show the rule itself, its inputs and consequences. A bullet list of
operations or links to code leaves that work to the reader.

Use the workflow and builder located through SKILL.md.
Follow templates/contract.md. Respect existing SGE contracts. For read-only
explanations draw the relevant views directly in chat. When saving, open
the result, follow the links and check readability. Give the reader one
starting link and a concrete path through the diagram.
