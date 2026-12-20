# Draw the repository you have open

Type **`$core`** in Codex. The agent investigates the repository, saves
the component descriptions and asks your browser to open **.core/index.html**.
It also returns the file link. Use the same request after changing the code.
If your editor runs in Windows Subsystem for Linux and the browser cannot
open automatically, press Win+R and paste the Windows path CORE returns.

Follow a labeled arrow, then select a box marked **+**. The frame keeps
that box's name and surrounds its own steps. Grey **From** and **To** boxes
show where data enters and leaves. **↗** opens a related view. Select
**−** on the frame to return to the parent. Where scenarios are
available, choose one to highlight its path. **All paths** resets the view.
Use the parent names to go back. On a small screen, select **Full size**
to pan across the diagram. On a larger screen, **Fit diagram** zooms out.

## Get the skill once

With Node.js 24 and Git available, ask Codex in the CORE distribution folder

> Install the personal CORE skill for my Codex account using `./core install-skill`.

The installer needs write access to your personal skills directory. It puts
the instructions and builder together in `$CODEX_HOME/skills/core`, normally
`~/.codex/skills/core`. It preserves a different existing copy. Open a fresh
Codex session in any repository and type `$core`. No per-project installation
is required.

For a previous personal installation, use `./core install-skill --upgrade`
once. This moves the entire previous copy to `$CODEX_HOME/backups` before
installing the new skill. Add `--dry-run` to preview the change.

## Use the skill directly without installing

If you can read the CORE distribution, give Codex the absolute path to
its skill in the same request. Substitute the actual path on your machine.

> Use the skill at /path/to/core/skills/core/SKILL.md to draw this repository.

Both routes save the component specifications and the HTML diagram in the
target repository. Neither requires changes to its application code, AGENTS.md
or skill settings. If you only want a read-only answer, ask for one explicitly.
