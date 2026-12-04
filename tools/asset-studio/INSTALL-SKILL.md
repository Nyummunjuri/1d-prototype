# Install the asset-ready-prototype skill

For an AI agent. The skill is the folder `skill/asset-ready-prototype/` next to this file.
Install it once; after that, every new or edited game prototype follows it.

- **Claude Code** — copy the folder `skill/asset-ready-prototype/` to `~/.claude/skills/asset-ready-prototype/`
  (all projects) or to `<project>/.claude/skills/asset-ready-prototype/` (one project only).
- **Codex** — copy the same folder to `~/.codex/skills/asset-ready-prototype/`. If this Codex version has no
  skills folder, add this line to the project's `AGENTS.md` instead:
  "For all game art, follow C:\Users\User\Documents\1DPrototype\tools\asset-studio\skill\asset-ready-prototype\SKILL.md".
- **Claude app (chat / desktop)** — an agent cannot save a skill by itself. Tell the user to add
  `asset-ready-prototype.skill` (in this folder) in Settings → Skills, or to press Save on a skill card.

Replace an older copy if one exists. Report where you installed it. Do not edit Asset Studio itself.
