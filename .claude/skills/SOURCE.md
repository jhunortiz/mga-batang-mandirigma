# Where these skills come from

Copied unchanged from https://github.com/gamedev-skills/awesome-gamedev-agent-skills
at commit `2edd54a2af7234030770e862b155057df79988be` (Apache-2.0, see `LICENSE` and `NOTICE`).

Only the 17 skills that fit this game (three.js, web, action RPG) are here. The skills for
engines this game does not use (Godot, Unity, Unreal, Roblox and others) and the repo's
`router` skill, which points to all of them, were left out. Some "Related skills" lines
therefore name skills that are not installed.

Many code samples are in Godot or Unity. Use the technique and write it in this game's JavaScript.

## 2D skills

- `generate2dsprite`, `generate2dmap`, `codeart2d`: copied unchanged from
  https://github.com/0x0funky/agent-sprite-forge at commit
  `7c9266a681eb78b0061fe3a497274b4576acf71a` (MIT).
- `2d-games`: from https://github.com/vudovn/antigravity-kit at commit
  `549ba3dc2eb1d40fccb5b6d792eba4101c80cd69` (MIT). Its `allowed-tools` line was removed, so
  it does not pre-approve file edits.

Their scripts need Python with `numpy` and `Pillow`; some need `scipy`, and SVG work in
`codeart2d` needs `resvg-py`.

Left out: `generate2dmedia` (calls paid image and video services once a key is set) and
`video2dsprite` (needs image-to-video clips). So skip the `forge_doctor.py` and
`route_media.py` steps and the `pixel_look.py` `ask-redraw` and `redraw` commands. Draw the art
in ChatGPT or Gemini, then use these tools on it as `existing` art.

## Game development plugins

From https://github.com/HermeticOrmus/claude-code-game-development at commit
`b0d3bbf9c4982ab4a86edc46ecc85a5284b97c3c` (MIT). Each plugin is a skill here plus an agent in
`.claude/agents` and a command in `.claude/commands`:

| Plugin | Skill | Agent | Command |
|---|---|---|---|
| procedural-generation | `procgen-patterns` | `procgen-engineer` | `/procgen` |
| playtesting | `playtest-patterns` | `playtest-coordinator` | `/playtest` |
| game-architecture | `game-arch-patterns` | `game-architect` | `/game-arch` |

Their samples are Godot code, so one note was added to each file: write JavaScript here.
The other game plugins are for other engines, or cover what the 17 skills above already do.

## Not installed

- Godot MCP and Unity MCP: this game uses neither engine.
- Blender MCP (https://github.com/ahujasid/mcp-for-blender): it runs on the computer that has
  Blender, so it is not part of this repo.
