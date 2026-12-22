# neorgon-forge

Thirty-one skills for finding your way into hard work, taking it on, then explaining it, then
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
| `ios-release` | An iOS listing, archive or TestFlight release needs verified completion |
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
| `first-use` | A page is about to meet people who have never seen it |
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
servers and no telemetry. Anything else a skill asks for, such as reading a spec page or
installing a tool, Claude does with its own tools, under your Claude Code permission settings.

`ios-release` can use an existing project release toolkit to contact Apple, upload app
binaries and screenshots, and change authorized draft metadata, pricing or availability.
It does not bundle credentials or automatically submit/release an app.

### Where the scripts write

The scripts read the repo you are working in. When they write, their defaults are four places in
that repo: `.forge/` for working state, `docs/atlas/`, `post/` and `images/`, the rule argued in
the repo's `docs/authoring.md`. Temporary files go under your temp directory and are cleaned up,
except the two directories named below. The exceptions:

- A script that takes an output path writes where you point it: `brandmark`'s `vendor.sh
  <outdir>`, `mascot-forge`'s `generate.py --out`, `quiz-set`'s `build-set.mjs --out`,
  `runcible-book`'s `scaffold-book.mjs --out <books-dir>` (with `--index`, also that
  directory's `index.json`), `atlas`'s `scan.py`, `diagram.py` and `render.sh` when given a
  path of your own, and the `task`, `wayfind` and `untangle` scripts, which write to the
  directory `FORGE_BRIEF_DIR` names instead of `.forge/` when it is set.
- `rappel-deck`: `build-deck.mjs` with no `--out` writes `<id>.json` in the working directory.
- `mascot-forge`: `prep-frames.py` keeps full-resolution masters in `scripts/mascot/masters/`.
- `wizard`: the skill copies `template.sh` into the repo as `scripts/setup-<thing>.sh`, and that
  script writes the values you enter into `.env`.
- `atlas`: `build.py --scaffold` creates `mkdocs.yml` and `docs/index.md` when they are missing
  and appends `site/` to `.gitignore`.
- `groundwork` and `antenne`: `docrun.sh --run` works in a new directory under your temp
  directory, or in `--workdir`, and `submit.sh scratch` makes one for drafts outside every repo.
  Both are left there to inspect.
- `penname`: `feedback-add.sh` appends a rule to a persona's ledger inside the skill's own
  folder, `feedback/<persona>.md`, not in your repo. Under a plugin install that is the
  installed copy.

### Code the scripts run that this plugin did not write

- `first-use`: `first-look.mjs` opens the address you give it in Playwright's Chromium, loaded
  from the working directory's `node_modules`, so that page's own scripts run and make their
  usual requests. It types one made-up word into the first text field and submits nothing.
  Screenshots go to `.forge/first-use/`, or to the directory you name. It never installs
  Playwright.
- `groundwork`: `docrun.sh --run` executes the bash blocks of a tutorial you point it at, with
  your shell's privileges. Without `--run` it only lists them.
- `callsign`, `quiz-set`, `rappel-deck` and `runcible-book`: `callsign.mjs`, `validate-set.mjs`,
  `validate-deck.mjs` and `validate-book.mjs` import and run `tools/callsign.mjs` or the
  matching `tools/validate-*.mjs` from a local checkout of the site (`callsign-site`,
  `quiz-site`, `rappel-site`, `runcible-site`). They use the first checkout found: at `--site`;
  else in the folders above the file being checked; else in the working directory or its
  `projects/<site>` or `<site>` folder. `callsign.mjs`, which checks no file, searches the
  working directory and every folder above it, each with those two subfolders. With none found
  they stop without running anything.
- `pathfinder`: `validate-canvas.sh` runs, with Node, the first `validate.mjs` it finds in the
  working directory, in `projects/pathfinder-site/` or in
  `~/dev/Personal/projects/pathfinder-site/`. When there is none it downloads the published one
  and runs that.
- `atlas`: `render.sh` runs `@mermaid-js/mermaid-cli@11.12.0` through `npx -y`, which installs
  that pinned version from npm on first use.
- `writeup`: `rasterize.mjs` loads the `sharp` image library from the working directory's
  `node_modules`, or from the directory `SHARP_FROM` names. It never installs it.
- `antenne`: `submit.sh` hands a story to the Antenne checkout's own client,
  `projects/antenne-site/scripts/submit-drafts.py`, and only through `scripts/antenne_trust.py`
  in the monorepo you are working in, which first checks the client against the hashes its
  owner pinned after reading it. It stops when either is missing.
- `docket`, `closeout` and `antenne`: `collect.sh` runs that client with `--status`, through the
  same check, when a submit key exists. The `docket` and `closeout` collectors also run the
  Neorgon monorepo's own tools when they find them in the working directory:
  `neorgon-harness/bin/sweep.py run --dry-run` (and `run.py list` for `docket`), and
  `scripts/fleet.sh` when you pass `--fleet`. Outside that monorepo they skip those sections.

The plugin does not constrain what that code does, network access included.

### What reaches the network

These scripts make requests of their own, and only when their skill runs them:

- `mascot-forge`: `generate.py` sends your prompt and any reference images to Google's Gemini API
  (`generativelanguage.googleapis.com`) with `GEMINI_API_KEY` (or `SEKILIST_GEMINI_API_KEY`), and
  `prep-frames.py --remove-bg` sends each frame to remove.bg (`api.remove.bg`) with
  `REMOVE_BG_API_KEY`, caching the answers under `.forge/cache/removebg/`. Each key is read from
  the environment or the nearest `.env`, and never printed.
- `wizard`: the setup script it generates opens the dashboard URLs it names in your browser, and
  its `set_secret` and `set_var` helpers send the values you type to GitHub with `gh secret set`
  and `gh variable set`, as secrets or variables on the repo `gh` resolves from the working
  directory, using `gh`'s own login.
- `brandmark`: `vendor.sh` downloads SVG icons from `cdn.simpleicons.org`.
- `atlas`: `render.sh` fetches mermaid-cli and its dependencies from the npm registry through
  `npx`.
- `pathfinder`: `validate-canvas.sh` downloads `validate.mjs` from `pathfinder.neorgon.com` when
  no local copy is found.
- `penname`: `shipcheck.sh` requests every link in a draft to check it still answers; pass
  `--no-network` to skip that.
- `antenne`, `docket` and `closeout`: `submit.sh send` posts stories to the Antenne desk
  (`submit.sh check` sends nothing), and the three collectors ask the desk for its queue counts
  and ages. All of it goes through the Antenne checkout's client, signed with a submit key from
  `ANTENNE_KEY` or `~/.config/antenne/submit-key`. With no key, the collectors skip the request.

## Install

As a Claude Code plugin, the whole set, updated as a unit:

```
/plugin marketplace add LucianoAdonis/neorgon-forge
/plugin install neorgon-forge@neorgon-forge
```

Refresh with `/plugin update neorgon-forge`.

The [repo README](https://github.com/LucianoAdonis/neorgon-forge#readme) covers the other two
routes, with their commands: the skills CLI, for one skill or for an agent other than Claude
Code, and a clone with `make install`, which symlinks the skills so edits are live. Pick one
route per machine. Each one places its own copy at the same skill names, and whichever lands
second wins without saying so.

## License

MIT. The license text is
[`LICENSE`](https://github.com/LucianoAdonis/neorgon-forge/blob/main/LICENSE) at the repo
root, and `plugin.json` declares `"license": "MIT"`.
