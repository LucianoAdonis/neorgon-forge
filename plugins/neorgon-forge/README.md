# neorgon-forge

Twenty-nine skills for finding your way into hard work, taking it on, then explaining it, then
keeping the result consistent.

They are arranged by **where in the work you are**, not by topic, because that is the question
you actually have when you go looking for one. Start at `/forge` when you can describe the
situation but not name the tool: it routes over the rest and settles the pairs that sound alike.
Start at `/docket` when nothing is in progress and the next thing is unchosen.

`task`, `debrief` and `writeup` share one brief, `.forge/brief.md`, written while the work
happens. The deck and the post read it, so the account of the work is a record rather than a
recollection.

Each skill has a page in the repo's
[`docs/skills/`](https://github.com/LucianoAdonis/neorgon-forge/tree/main/docs/skills), and the
[repo README](https://github.com/LucianoAdonis/neorgon-forge#readme) draws how they chain.

## The skills

The list below is the `skills` array in `.claude-plugin/plugin.json`, grouped by the directory
each skill lives in. The plugin ships exactly what that array lists.

### `before/`: you have not started

| Skill | Use it when |
|---|---|
| `forge` | You can describe the situation but not name the tool |
| `docket` | Nothing is in progress and the next thing is unchosen |
| `wayfind` | You do not know where a change goes |
| `untangle` | The problem resists a plan |
| `grill` | The plan needs arguing with before anyone builds |
| `atlas` | An app needs docs that can be checked |
| `pathfinder` | A Pathfinder canvas, brief or link is in play |

### `during/`: the work is happening

| Skill | Use it when |
|---|---|
| `task` | A problem to solve, not an edit to make |
| `wizard` | A step only a human can take |
| `handoff` | The work is moving to another session |
| `repitch` | An answer did not land |
| `secret-safe-reporting` | Anything touching sensitive data, and before a repo's first push |

### `after/`: it is done and someone has to hear about it

| Skill | Use it when |
|---|---|
| `antenne` | What landed might be news the Neorgon fleet wants to hear |
| `debrief` | You need to present what changed |
| `writeup` | You need to publish what changed |
| `deckcraft` | A deck lists topics instead of making a claim |
| `closeout` | The work has landed and the question is what is left |

### `craft/`: standing quality, reached for on its own schedule

| Skill | Use it when |
|---|---|
| `penname` | Prose must sound like the author, not a model |
| `voicecheck` | Copy needs auditing, aligning, or de-AI-ing |
| `groundwork` | A tutorial is about to promise steps |
| `quizmaster` | Source material should become a runnable exam |
| `mascot-forge` | A character to generate, cut out, and rig |
| `brandmark` | A UI needs recognizable company or service logos |
| `callsign` | A project, service or tool needs a codename in Armored Core part grammar |
| `sigil` | A site needs its own mark: glyph, accent, favicon set |
| `tabletop` | A game must both print and run without drifting |
| `runcible-book` | A subject should become a Runcible Book |
| `rappel-deck` | A word list should become spaced repetition cards |
| `quiz-set` | Material should become a short game round that explains a miss |

## What it runs and what it sends

The plugin is skills only: `SKILL.md` instructions, reference files, and bash, Python and Node
scripts that run on your machine when a skill tells Claude to run them. It has no hooks, no MCP
servers and no telemetry. The scripts read the repo you are working in, and the ones that write
do so under `.forge/`, `docs/atlas/`, `post/` or `images/` in that repo, with two exceptions
argued in the repo's `docs/authoring.md`.

One script runs commands it did not write: `groundwork`'s `docrun.sh --run` executes the bash
blocks of a tutorial you point it at, with your shell's privileges, in a scratch directory.
Without `--run` it only lists them.

A few scripts reach the network, and only when their skill runs:

- `mascot-forge`: `generate.py` sends your prompt and reference images to Google's Gemini API,
  and `prep-frames.py` sends frames to remove.bg, each with an API key you supply in the
  environment or a local `.env`.
- `brandmark`: `vendor.sh` downloads SVG icons from `cdn.simpleicons.org`.
- `atlas`: `render.sh` runs `npx -y @mermaid-js/mermaid-cli@11.12.0` to render diagrams.
- `pathfinder`: `validate-canvas.sh` downloads the validator from `pathfinder.neorgon.com` when
  no local Pathfinder checkout is found, then runs it with Node.
- `penname`: `shipcheck.sh` requests every link in a draft to check it still answers; pass
  `--no-network` to skip that.
- `antenne`: `submit.sh` submits a story only through the Antenne checkout's own client, and
  stops when there is no checkout.

## Install

As a Claude Code plugin, the whole set, updated as a unit:

```
/plugin marketplace add LucianoAdonis/neorgon-forge
/plugin install neorgon-forge@neorgon-forge
```

Refresh with `/plugin update neorgon-forge`.

The repo README covers the other two routes: the skills CLI (`npx skills add
LucianoAdonis/neorgon-forge`), for one skill or for an agent other than Claude Code, and a
clone with `make install`, which symlinks the skills so edits are live. Pick one route per
machine. Each one places its own copy at the same skill names, and whichever lands second
wins without saying so.

## License

MIT. The license text is
[`LICENSE`](https://github.com/LucianoAdonis/neorgon-forge/blob/main/LICENSE) at the repo
root, and `plugin.json` declares `"license": "MIT"`.
