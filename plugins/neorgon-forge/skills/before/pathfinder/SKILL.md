---
name: pathfinder
description: "Use when a Pathfinder canvas is in play: the user hands over an exported brief (it opens with '## Situation'), pastes canvas JSON, shares a pathfinder.neorgon.com link (#z= or the older #s=), or wants finished work folded back into their map. Covers reading the brief in its intended mode, decoding a link exactly as the app does, emitting canvas JSON, a patch, or a compressed #z= share link that provably loads, the sixteen block types, and validating before handing over. Triggers on: 'here is my pathfinder export', 'turn this plan into a pathfinder canvas', 'update my canvas with what we found', 'make me a pathfinder link', 'what is in this pathfinder link'. Not for arguing with the plan itself (use grill) or building the deck about it (use debrief)."
argument-hint: "[brief|json|link] [target]"
user-invocable: true
license: MIT
---

# pathfinder: read and write Pathfinder canvases

Reads a Pathfinder handover (brief, JSON, or share link) the way its author
framed it, and writes results back as a canvas that provably loads. The
failure it prevents: hand-rolled canvas JSON that silently drops or retypes
half its blocks on import, and investigations whose answers die in the chat
log instead of returning to the map they came from.

## Step 1: read what arrived

- **A brief** (opens with `## Situation`): obey that section literally before
  anything else. It says whether a codebase exists, whether you can reach it,
  and what to do first. `## Task` carries the mode; Assumptions are unverified
  bets to pressure-test, Open Questions are genuine unknowns, Connections are
  the dependency order (`[implied: satisfies]` is the tool's inference from
  the two types, not the author's word), and Accepted gaps are settled, so do
  not raise them again. Do the work the brief asks for; this skill takes over
  again when results must go back.
- **A share link**: decode it with the app's own rules, never by hand:

  ```bash
  node "$FORGE/skills/pathfinder/scripts/share-link.mjs" decode '<link>' > canvas.json
  ```

  It reads `#z=` (compressed, what the Share button writes today) and `#s=`
  (the original, still opened), and refuses exactly the links the app would
  refuse, saying why. Blank fields are left out of a link on purpose; a
  decoded block without a description has lost nothing.
- **Canvas JSON**: load `reference/contract.md` for the exact shape, the
  sixteen types and every enum before touching it.
- **Nothing yet, the user wants a canvas from a plan**: build JSON per the
  contract. Rough x/y are fine; the app's Tidy arranges it.

## Step 2: write the result back

Emit one of:

- **A `pathfinder-patch`** when you were handed a brief and did the work: end
  the reply with the fenced block from `reference/contract.md`, addressing
  blocks by the ids the brief lists. The app previews it and applies it as
  one undo step. This is the default way back; a whole canvas is for new maps.
- **Full canvas JSON** for File ▾ → Import (replace, merge, or a new map).
- **An updated copy of their canvas**: keep every existing block `id` stable
  so a merge stays sane; wire new blocks to existing ids; keep the fields you
  did not set (`typeHint`, `gapAck`, pinned ports) exactly as they arrived.
- **A share link**, compressed, with the arrival marked:

  ```bash
  node "$FORGE/skills/pathfinder/scripts/share-link.mjs" encode canvas.json --via <your-name>
  ```

  It prints `https://pathfinder.neorgon.com/?via=<your-name>#z=...`. Keep the
  `?via=`: the arrival counter does not recognise `#z=` on its own. Add
  `--readonly` for a view-only link a reviewer answers with notes, and
  `--legacy` only when something downstream insists on the old `#s=` form.
  When it warns that the link is long, hand over the file instead.

## Step 3: prove it loads

```bash
bash "$FORGE/skills/pathfinder/scripts/validate-canvas.sh" canvas.json
bash "$FORGE/skills/pathfinder/scripts/validate-canvas.sh" '<the link you are about to hand over>'
```

It decodes a link the way the app does, then runs the app's own normalizer
(fetching it from the live site when no checkout is nearby), names every item
that would be dropped or coerced, and exits 0 clean / 1 lossy / 2 unreadable
or refused. `INFO` lines (an old `dashed` style) are lossless and do not
fail. Fix what it names; never hand over a canvas that validates lossy
without telling the user exactly what changes.

## Folding findings back: what becomes what

The judgment this skill exists for. Results map onto the canvas, not beside it:

| What you found | What it becomes |
|---|---|
| The answer to an Open Question | The question's `answer` field, evidence included; the block stays |
| An assumption you verified | The same block becomes a `decision` (keep its id, so its arrows survive) with the evidence in `rationale`; in a patch, that is a `verify` |
| An assumption you refuted | Same, but the decision records the refutation and what changes because of it |
| Work that has to be done once | An `implementation`, wired to the requirement it satisfies or the output it produces |
| How anyone will know it worked | A `metric` with its target in `criteria`, wired to the goal it measures |
| Who receives, approves or is affected | A `stakeholder`, wired to what they own or receive |
| Something else new that matters | A new block, typed honestly, wired to what it affects |
| Work that defines "done" | `criteria` entries on the requirement, goal, output or implementation, one short string each |
| A step you took | Leave it out unless it changes the plan; the canvas is the plan, not the log |

## Invariants

- **Never invent what you were not given.** No acceptance criteria, no
  rationale, no answers you do not have; the app renders `[NEEDS INPUT]` for
  a reason. The same goes for `gapAck`: accepting a gap is the author's call.
- **Say when a type is a guess.** A block you typed with low confidence gets
  `typeCheck: true`, so the card asks the author to confirm it.
- **Assumption versus question is semantic, not stylistic.** A belief being
  acted on unverified is an `assumption`; a known unknown is a `question`.
  The export instructs the reader differently for each.
- **Write one of the sixteen type ids.** An unknown type survives as Other
  (`custom`) with the original in `typeHint`, which keeps the block but loses
  every check its real type would get, and validates as lossy.
- **Write each arrow's `style`.** An arrow without one loads as `curved`, not
  `routed`; the dash lives in `pattern`.
- **Validate before handing over.** Every canvas and every link, every time;
  the script is one line.
