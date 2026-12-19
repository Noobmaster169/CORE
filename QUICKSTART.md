# Draw the repository you have open

Type **`$core`** in Codex. The skill reads the project, records what each
component does and gives you a link to **.core/index.html**. Select a dark box
to go inside that part. The names above the diagram take you back up.

Use the same request after code changes. The agent revisits the behavior,
updates the diagrams and runs the builder. Reload an open page to see the
new version.

## Get the skill once

With Node.js 24 and Git available, ask Codex in the CORE distribution folder

> Install the personal CORE skill for my Codex account using `./core install-skill`.

The installer needs write access to your personal skills directory. It puts
the instructions and builder together in `$CODEX_HOME/skills/core`, normally
`~/.codex/skills/core`. It preserves a different existing copy. Open a fresh
Codex session in any repository and type `$core`. No per-project installation
is required.

## Use the skill directly without installing

If you can read the CORE distribution, give Codex the absolute path to
its skill in the same request. Substitute the actual path on your machine.

> Use the skill at /path/to/core/skills/core/SKILL.md to draw this repository.

Both routes save the component specifications and the HTML diagram in the
target repository. Neither requires changes to its application code, AGENTS.md
or skill settings. If you only want a read-only answer, ask for one explicitly.
