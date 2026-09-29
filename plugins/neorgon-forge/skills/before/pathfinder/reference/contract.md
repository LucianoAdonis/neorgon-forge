# The canvas contract, condensed

The authoritative copy is https://pathfinder.neorgon.com/llms.txt, and behind
it the app's own `js/normalize.js` (what loads) and `js/state.js` (what a link
carries). This crib carries what emitting a canvas needs; when it disagrees
with them, they win.

## Shape

```json
{
  "blocks": [
    {
      "id": "b1", "type": "requirement", "title": "Short imperative phrase",
      "description": "One or two sentences.", "notes": "",
      "x": 0, "y": 0,
      "actions": [],
      "questions": [{ "text": "Open question?", "answer": "" }],
      "criteria": ["short definition-of-done strings"],
      "rationale": "decisions only: why, and what was rejected",
      "priority": "high", "status": "in-progress",
      "typeCheck": true
    }
  ],
  "arrows": [
    { "id": "a1", "from": "b2", "to": "b1", "label": "depends on",
      "relation": "depends-on", "style": "routed", "pattern": "solid" }
  ],
  "groups": [{ "id": "g1", "label": "Phase 1" }],
  "meta": {
    "title": "Canvas title",
    "contextBrief": "One or two lines of framing",
    "prompt": { "mode": "investigate", "tone": "auto", "detail": "standard", "pre": [] },
    "situation": {
      "codebase": "current", "runtime": "code", "firstMove": "read",
      "repoHint": "org/repo", "constraints": "One boundary per line"
    }
  }
}
```

Only `id`, `type`, `title`, `x`, `y` are required per block; `from`/`to` per
arrow. `blocks` may be an array or an object keyed by id: Download JSON
writes the array, a share link carries the object. Keep whichever arrived.
Unknown fields and unknown enum values are dropped or coerced on import, never
rejected, and `validate-canvas.sh` names each one. Rough positions are fine;
the app's Tidy lays the graph out.

## Block types

Sixteen, grouped by the question each answers. Map a piece of work in this
order: Why, Who, Proof, What, How, Doubt. Write the **id** in `type`.

| `type` | Label in the app | Step | Use for |
|---|---|---|---|
| `goal` | Goal | Why | What you want to achieve |
| `problem` | Problem | Why | An issue happening now |
| `stakeholder` | Stakeholder | Who | Who receives, approves or is affected |
| `metric` | Metric | Proof | A measurable signal with a target |
| `requirement` | Requirement | What | Must be true when done |
| `output` | Output | What | A deliverable someone can hold: report, doc, release |
| `implementation` | Implementation | How | Work done once to build or change something |
| `process` | Process | How | A recurring step in a workflow |
| `terminator` | Trigger / End | How | What starts or ends a flow: an event, a cadence, a finish |
| `decision` | Decision | How | A choice made, or one to make |
| `resource` | Resource / System | How | An existing team, tool, system or data source |
| `assumption` | Assumption | Doubt | A belief you are treating as true |
| `risk` | Risk | Doubt | Something that might go wrong |
| `question` | Open Question | Doubt | A genuine unknown |
| `context` | Context | Other | Background that frames the work |
| `custom` | Other | Other | Untyped: checks skip it |

Pairs that get confused:

- Every time the flow runs is a `process`; once, to build or change
  something, is an `implementation`.
- A moment in time is a `terminator`; a thing someone can hold is an `output`.
- A number with a target is a `metric`; the target goes in its `criteria`.
- A problem is happening now; a risk only might.

A label written where the id belongs (`"Trigger / End"`, or the retired
`"Start / End"`) still loads as its type, and the validator says so. A type
the app does not know loads as `custom` with the original kept in `typeHint`,
so the block survives, but it validates as a COERCE: write one of the sixteen.

## Fields that need judgment

- `criteria`: short strings, the block's definition of done, on `goal`,
  `requirement`, `output`, `implementation` (optional there: an implementation
  wired to a requirement inherits its criteria). On a `metric` they are its
  Targets. They feed the prompt, tasks.md and the EARS export.
- `rationale`: on `decision` blocks, why it was made.
- `typeCheck`: `true` when the type is a low-confidence guess nobody has
  confirmed; the card asks the author to confirm it. Set it on blocks you
  typed by guessing; omit it on blocks you typed deliberately.
- `gapAck`: gap ids (`"gap-no-criteria"`) the **author** accepted for this
  block; the prompt lists them under "Accepted gaps". Keep the ones that
  arrived. Never add one: accepting a gap is the author's call.
- `typeHint`: written by the app, never by you. Keep it when round-tripping a
  canvas; a newer build uses it to restore the block's real type.
- `highlight` (`alert` `focus` `go` `hold` `festive`) is presentation only.
  Do not encode meaning in it.

## Arrows

- `style` is the route only: `routed` (steers around cards), `curved`,
  `straight`, `elbow`. **Write it**: an arrow with no `style` loads as
  `curved`; `routed` is only the default for connections drawn in the app.
  The old values `dashed` and `dotted` still load, as `curved` plus that
  pattern (an INFO line, not a failure).
- `pattern`: `solid` (default) `dashed` `dotted`.
- `relation`: `precedes`, `depends-on` (the target comes first), `blocks`,
  `informs`, `related`. Explicit meaning beats label text; `informs` and
  `related` add context without task order.
- `fromPort` / `toPort`: `left` `right` `top` `bottom`, or omit for automatic.
- `portsBy`: who chose those sides. `import` when they came from a file or
  another tool, which includes you: mark any sides you pin `import`, so Tidy
  may move them. `tidy` is what auto-layout writes, never yours to set.
  Omitted means a person chose them; leave it omitted only on sides that
  arrived that way.
- An unlabelled arrow between some type pairs prints an implied verb in the
  prompt (implementation to requirement "satisfies", metric to goal
  "measures", output to stakeholder "delivered to", and so on), so a label
  that only repeats it adds nothing.

## Other enums

- `actions`: `resolve` `prepare` `recollect` `reinforce` `validate`
- `priority`: `high` `medium` `low` · `status`: `not-started` `in-progress`
  `done` `blocked`
- `meta.prompt.mode`: `plan` `investigate` `explore` `build` `clarify`
- `meta.prompt.tone`: `auto` `formal` `casual` `technical` ·
  `detail`: `standard` `brief` `detailed` ·
  `pre`: `tasks` `edge` `errors` `docs` `security` `typescript`
- `meta.situation.codebase`: `none` `current` `other` `greenfield` ·
  `runtime`: `chat` `code` `ide` · `firstMove`: `read` `ask` `plan` `act`
- `meta.cardStyle`: `outline` `bar` `header` `tint` `plain`

## Semantics that matter

- `assumption` = acted on without checking; `question` = known unknown. The
  export pressure-tests the first and answers the second.
- Accepted gaps in a brief are settled: do not raise them again as findings.

## The patch (writing results back)

End a reply to an exported brief with a fenced block; the app previews and
applies it as one undo step. Address blocks by the ids the prompt lists.

```pathfinder-patch
{
  "format": "pathfinder-patch",
  "version": 1,
  "note": "one line the human sees first",
  "answers":  [{ "block": "b3", "question": 0, "answer": "..." }],
  "verify":   [{ "block": "b5", "verdict": "verified|refuted", "evidence": "required" }],
  "status":   [{ "block": "b2", "status": "done" }],
  "criteria": [{ "block": "b4", "add": ["..."] }],
  "notes":    [{ "block": "b2", "note": "appends to block notes, prefixed Review:" }],
  "blocks":   [{ "id": "n1", "type": "problem", "title": "..." }],
  "arrows":   [{ "from": "n1", "to": "b2", "label": "explains", "style": "routed" }]
}
```

A `verify` turns the assumption into a decision in place (arrows survive);
evidence is required. New blocks and arrows take the canvas shapes above,
including the sixteen types. Never patch in answers you do not have; an empty
patch is a valid reply.

## Links

Two formats. The app opens both, and will keep opening `#s=`; the hash must
**start** with one of them.

| Hash | Payload | Written by |
|---|---|---|
| `#z=` | deflate-raw of the canvas JSON text (UTF-8, not percent-encoded), base64url, no padding | The app's Share button; `share-link.mjs encode` |
| `#s=` | `btoa(encodeURIComponent(JSON.stringify(canvas)))` | The original; the app's fallback; `share-link.mjs encode --legacy` |

- **Emit `#z=` with `?via=<name>`**:
  `https://pathfinder.neorgon.com/?via=<name>#z=...`. `via` is 1 to 32
  letters, digits or dashes. The arrival counter reads it and does not
  recognise `#z=` on its own. `?readonly&via=<name>` opens the map view-only,
  where a reader's review notes come back as a patch.
- Build and read links with `scripts/share-link.mjs`, not by hand. It follows
  the app's reader step by step: what it decodes is what the app opens, and
  what it refuses the app refuses too.
- A share link drops blank fields (an empty description, no actions) because
  the normalizer restores them. A decoded block without them has lost nothing.
- Anything after the first `&` in the hash (dot voting's `&votes=`) is not
  part of the canvas.
- The app refuses a `#z=` that inflates past 8,000,000 bytes, and opens
  nothing from a payload without `blocks`.
- By URL instead: `?src=<https url>` (GitHub raw or gist, or the site itself,
  1 MB cap) for a canvas too large for a link.
