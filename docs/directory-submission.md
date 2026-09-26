# Submitting neorgon-forge to the Claude plugin directory

The directory is Anthropic's catalog of plugins and connectors, browsed on the
Customize page in claude.ai and the desktop app. One listing reaches claude.ai on
the web, the desktop and mobile apps, and Cowork, and a plugin someone adds there
also loads in their Claude Code sessions. Submitting needs a paid claude.ai plan
(Pro, Max, Team or Enterprise), and on Pro or Max an individual author submits
from their own account, so no Team or Enterprise org is needed.
This file records how to submit and what was verified, so a resubmission or an
audit does not start from scratch. Source of truth for the process, fetched
2026-09-26:

- https://claude.com/docs/directory/publish (who can submit, what review involves,
  moving an earlier Console submission)
- https://claude.com/docs/plugins/submit (the portal steps, and updating a
  published plugin)
- https://claude.com/docs/plugins/pre-submission-checklist (what the portal's
  Validate step and the scan check)
- https://code.claude.com/docs/en/plugins/publish (how a listing reaches Claude
  Code users)

## Readiness, verified 2026-09-26

| Requirement | State |
|---|---|
| Public repo (it must be public before the listing goes live) | yes: https://github.com/LucianoAdonis/neorgon-forge |
| `claude plugin validate ./plugins/neorgon-forge --strict` (plugin manifest) | passes (Claude Code 2.1.278) |
| `claude plugin validate . --strict` (marketplace manifest) | passes (Claude Code 2.1.278) |
| `make validate` (house standard, 29 skills, set-level coverage included) | passes |
| `npx skills@latest add . -l` (the skills CLI reads the bucket layout) | not re-run; listed 23 on 2026-08-29 |
| README of at least 40 words in the plugin folder, code blocks not counted (the portal blocks without one) | `plugins/neorgon-forge/README.md`, added 2026-09-26; on GitHub once pushed |
| License (a `LICENSE` file in the plugin folder, or `license` in `plugin.json`) | MIT, set in `plugin.json` |
| Every skill has a `SKILL.md`, an `agents/openai.yaml` and a docs page | 29 of 29 |
| Bundled MCP connectors (extra review, more user warnings) | none |
| Version | 2.6.0 |

`claude plugin validate` checks that the files are well formed; the portal's
**Validate** step runs more checks (README, license, name, file limits), so a
clean local run does not guarantee a clean portal run.

Previously verified 2026-08-29 at 23 skills and version 2.2.0, and 2026-08-21
at 13 skills, before the arc-position buckets, the `forge` router and the README
map existed.

The plugin bundles skills only, no MCP connectors, so it avoids the connector
review path entirely. `secret-safe-reporting` is about not leaking sensitive
data in reports; it reads nothing on its own.

## How to submit (one time, needs you)

The submission is a signed-in portal; it cannot be done from a coding session.
As an individual author, use the developer portal from a claude.ai account on a
Pro or Max plan (free accounts cannot submit):

1. Connect your GitHub account on claude.ai first. The portal checks that the
   connected account can push to the repo before it lets you create or submit.
2. Open https://claude.ai/directory/manage, select **Submit new**, then
   **Plugin bundle**.
3. On **Source**: **Repository** `LucianoAdonis/neorgon-forge`, **Plugin path**
   `plugins/neorgon-forge` (the folder that holds `.claude-plugin/plugin.json`),
   and leave **Branch or tag** empty to track the default branch, `main`.
4. Select **Validate**, fix every finding marked **Blocking**, push, and validate
   again. **Push first**, always: a validation result applies to one commit.
5. Check **Listing details** (read from `plugin.json` and the plugin folder's
   README), answer **Data handling**, confirm the contact email and the four
   acknowledgements on **Compliance**, then **Submit for review**. Keep
   **GitHub push webhook** (the default) under how new versions arrive; setting
   it up needs admin access to the repo.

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
holds some behaviour for a reviewer. Two things here match its descriptions, so
expect a hold rather than a clean pass (not yet confirmed in the portal):
`atlas`'s `render.sh` runs a package through `npx`, pinned to an exact version,
which the checklist always holds; and `mascot-forge` reads `GEMINI_API_KEY` and
`REMOVE_BG_API_KEY` from the environment or `.env` and sends them to Google and
remove.bg, where the checklist asks for such values through `userConfig` and
holds a credential read from the user's machine.
