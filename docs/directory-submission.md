# Submitting neorgon-forge to the Claude plugin directory

The directory is Anthropic's catalog of plugins and connectors, browsed on the
Customize page in claude.ai and the desktop app. One listing reaches claude.ai on
the web, the desktop and mobile apps, and Cowork, and a plugin someone adds there
also loads in their Claude Code sessions. Submitting needs a paid claude.ai plan
(Pro, Max, Ultra, Team or Enterprise), and on Pro, Max or Ultra an individual
author submits from their own account, so no Team or Enterprise org is needed.
This file records how to submit and what was verified, so a resubmission or an
audit does not start from scratch. Source of truth for the process, fetched
2026-09-26 and re-read 2026-11-03:

- https://claude.com/docs/directory/publish (who can submit, what review involves,
  moving an earlier Console submission)
- https://claude.com/docs/plugins/submit (the portal steps, and updating a
  published plugin)
- https://claude.com/docs/plugins/pre-submission-checklist (what the portal's
  Validate step and the scan check)
- https://code.claude.com/docs/en/plugins/publish (how a listing reaches Claude
  Code users)

## Readiness, verified 2026-11-03

| Requirement | State |
|---|---|
| Public repo (it must be public before the listing goes live) | yes: https://github.com/LucianoAdonis/neorgon-forge |
| Pushed (the portal validates what is on GitHub, one commit at a time) | **no**: GitHub's `main` is still 2.6.0 without the plugin README. `git log origin/main..main` lists what it lacks |
| `claude plugin validate ./plugins/neorgon-forge --strict` (plugin manifest) | passes (Claude Code 2.1.296) |
| `claude plugin validate . --strict` (marketplace manifest) | passes (Claude Code 2.1.296) |
| `make validate` (house standard, 30 skills, set-level coverage included) | passes |
| `npx skills@latest add . -l` (the skills CLI reads the bucket layout) | not re-run since 2026-08-29, when it listed 23 |
| README of at least 40 words in the plugin folder, code blocks not counted (**Blocking** without one) | `plugins/neorgon-forge/README.md`, about 1,600 words outside code blocks. Not on GitHub until the push: `gh api repos/LucianoAdonis/neorgon-forge/contents/plugins/neorgon-forge/README.md` answers 404 until then |
| License (a `LICENSE` file in the plugin folder, or `license` in `plugin.json`) | MIT, set in `plugin.json` |
| `name` in lowercase letters, digits and hyphens, distinctive, not a reserved word; `description`, `author` and `version` set | `neorgon-forge`; all three set |
| Every skill has a `SKILL.md`, an `agents/openai.yaml` and a docs page | 30 of 30 |
| Plugin folder: at most 512 files, none but an image or font over 256 KiB, only text, PNG, JPEG, GIF, WebP and fonts | 181 files, the largest 23 KiB, all text |
| Repository: under 50 MiB archived and 10,000 files, no OS files (`.DS_Store` and the like), symlinks, submodules, LFS pointers or `.gitattributes`, names valid on Windows and macOS | 0.4 MB archived, 237 files, none of the rest |
| Every package launcher pinned to an exact version (**Blocking** when not) | one, `atlas`'s `render.sh`, with the pin written on the `npx` line itself |
| No `.npmrc`, `bunfig.toml`, `uv.toml` or lockfile beside a launcher | none |
| Hooks, MCP connectors, `` !`...` `` lines in a skill (what the checks on followed scripts read) | none |
| Version | 2.7.0 |

`claude plugin validate` checks that the files are well formed; the portal's
**Validate** step runs more checks (README, license, name, file limits), so a
clean local run does not guarantee a clean portal run. The plugin-folder,
repository and launcher rows were checked by hand against the 2026-11-03
checklist with `git ls-files`; `make validate` does not check them, so re-check
them before a resubmission.

Previously verified 2026-09-26 at 29 skills and version 2.6.0 (Claude Code
2.1.278), 2026-08-29 at 23 skills and version 2.2.0, and 2026-08-21 at 13
skills, before the arc-position buckets, the `forge` router and the README map
existed.

The plugin bundles skills only, no MCP connectors, so it avoids the connector
review path entirely. `secret-safe-reporting` is about not leaking sensitive
data in reports; it reads nothing on its own.

## How to submit (one time, needs you)

The submission is a signed-in portal; it cannot be done from a coding session.
As an individual author, use the developer portal from a claude.ai account on a
Pro, Max or Ultra plan (free accounts cannot submit):

1. Push `main`. The portal reads GitHub, and the plugin README it blocks
   without is not there until the push (see the readiness table).
2. Connect your GitHub account on claude.ai. The portal checks that the
   connected account can push to the repo before it lets you create or submit.
3. Open https://claude.ai/directory/manage, select **Submit new**, then
   **Plugin bundle**.
4. On **Source**: **Repository** `LucianoAdonis/neorgon-forge`, **Plugin path**
   `plugins/neorgon-forge` (the folder that holds `.claude-plugin/plugin.json`),
   and leave **Branch or tag** empty to track the default branch, `main`.
5. Select **Validate**. A finding marked **Blocking** stops the submission: fix
   it, push, and select **Re-validate**, because a report covers one commit and
   does not change when you push. A **Policy hold** does not stop it; two are
   expected, listed at the end of this file.
6. Check **Listing details**, which are read from `plugin.json` and the plugin
   folder's README.
7. Answer **Data handling**: whether the plugin reads or stores personal data,
   whether it sends data to services other than its declared connectors, how
   long it keeps data, and whether it is meant for people under 18. It declares
   no connectors, and the README's "What reaches the network" names every
   service its scripts call (Gemini, remove.bg, GitHub through `gh`, npm, Simple
   Icons, pathfinder.neorgon.com, the Antenne desk, and each link `penname`
   checks in a draft), so the second answer is yes.
8. On **Compliance**, confirm the contact email and select all four
   acknowledgements.
9. On **Review and submit**, keep **GitHub push webhook** (the default) under
   **How new versions reach the directory**, decide the **Auto-publish passing
   versions** toggle, and select **Submit for review**. The page that follows
   offers **Set up push updates**, which needs admin access to the repo.

Every version gets automated validation and a security scan, and a person
reviews a new listing before it goes live. Review time is not fixed; the portal
shows each submission's status. There is no separate application for the
**Verified** label: Anthropic decides it during review.

The earlier Claude Console form (platform.claude.com/plugins/submit) is no
longer supported. If a submission was made through it, open **Plugin
submissions** at https://platform.claude.com/plugins/submissions and select
**Withdraw**, then submit again in the portal; with no **Withdraw** button, email
`directory@anthropic.com` to have it moved. Until then the portal can refuse the
same repo and folder with **Already submitted by another organization**.

## After it publishes

Updates merged to the tracked branch, `main`, are picked up without resubmitting:
the directory checks it on a schedule, and on each push once the webhook is set
up, then scans the new commit. A version that passes goes live according to the
plugin's publish setting, which by default means selecting **Publish** in the
portal and an Anthropic reviewer publishing it. Until then the listing keeps
serving the last published version. `plugin.json` sets `version`, so raise it
with every release.

That is also why the plugin folder must stay accurate:
`plugins/neorgon-forge/.claude-plugin/plugin.json` and
`plugins/neorgon-forge/README.md` are what the listing renders from, not this
file, not the repo README and not the GitHub description.
`.claude-plugin/marketplace.json` still matters, for the
`/plugin marketplace add LucianoAdonis/neorgon-forge` route.

A Claude Code user receives a directory listing through their claude.ai
account: someone who adds the plugin from the directory has it on their
account, and Claude Code loads it as `neorgon-forge@synced`. It does not arrive
through `claude-plugins-official`, Anthropic's official Claude Code marketplace,
which does not take submissions through the portal.

## Terms

Directory plugins must comply with the Anthropic Software Directory Terms
(https://support.claude.com/en/articles/13145338-anthropic-software-directory-terms)
and Policy
(https://support.claude.com/en/articles/13145358-anthropic-software-directory-policy).
This plugin ships instructions and scripts, no telemetry and no bundled
third-party software. The security scan looks for behaviour a plugin does not
disclose, and the checklist asks the README to describe everything the plugin
runs, sends or fetches. The plugin README's "What it runs and what it sends"
section does that in three lists: where the scripts write, the code they run
that the plugin did not write (a tutorial's blocks, the validators and command
line of site checkouts, the Antenne client, mermaid-cli through `npx`), and
every script that makes a request, `wizard`'s `gh secret set` included. It was
checked against every script under `plugins/neorgon-forge/skills/` on
2026-09-26, and nothing checks it automatically: a script that gains a request,
a write target or a call into someone else's code needs its line there in the
same commit.

The checklist says a complete README does not make a behaviour allowed, and it
holds some behaviour for a reviewer even when disclosed. Two things here match
its descriptions, so expect a **Policy hold** rather than a clean pass (not yet
confirmed in the portal):

- **Runs a pinned npx or uvx package**: `atlas`'s `render.sh` runs
  `@mermaid-js/mermaid-cli@11.12.0` through `npx`, and the checklist always
  holds a pinned package, because its dependencies resolve at install time. An
  unpinned launcher blocks instead, which is why the pin is written on each
  `npx` line rather than kept in a shell variable (changed 2026-11-03).
- **Uses a credential from the user's machine**: `mascot-forge` reads
  `GEMINI_API_KEY` and `REMOVE_BG_API_KEY` from the environment or `.env` and
  sends them to Google and remove.bg, where the checklist asks for such values
  through a `userConfig` entry with `sensitive: true`.

Two more a reviewer may ask about, though the checklist names neither:
`pathfinder`'s `validate-canvas.sh` downloads `validate.mjs` from
pathfinder.neorgon.com and runs it when no local copy exists, and
`secret-safe-reporting` and `groundwork` use `AKIAFAKEFAKEFAKEFAKE`, the shape
of an AWS key on purpose, as their model of a synthetic placeholder. The
checklist blocks real credentials in any file; if **Validate** reads that one
as real, it is the line to change.
