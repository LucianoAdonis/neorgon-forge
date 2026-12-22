---
name: first-use
description: "Use before a site or tool is published, after its first screen changes, or when a review says people do not get it. Opens the page the way a newcomer does (slow network, data blocked, phone width, typing before it is ready) and reports whatever looks like an answer before there is one: a zero, an all-clear, a score nobody earned, an unlabelled sample, a blank first screen, a broken example, a result with no next step. Also reviews the catalogue card and the search words that lead to the page. Triggers on: 'review this as a new user', 'first-use review', 'does this make sense to someone new', 'check the empty states', 'it looks broken while loading', 'is the demo clear', 'before we launch this site'. Not for visual polish (that is a design review), not for wording alone (use voicecheck)."
argument-hint: "[url] [audit|fix]"
user-invocable: true
license: MIT
---

# first-use

Checks what a newcomer sees in the first minute, in the conditions they actually have. The
failure it prevents is a page that is wrong before it is ready: it was built and reviewed on
a fast machine with the data already there, so nobody saw it say "All systems nominal" while
every feed was still loading, or give a 50% score to an empty form.

`audit` (the default) reports and changes nothing. `fix` repairs what the audit confirmed.

## Step 1: Say what the page promises

Before opening it, write one line each:

- **Who arrives, wanting what.** Take it from the catalogue card, the page title and the
  search words that lead there. Those are the promise.
- **The first meaningful result.** The moment they have something they came for: a word
  explained, a chart of their own team, a plan to follow. Not "the page loaded".

## Step 2: Open it badly, on purpose

```bash
node "$FORGE/skills/first-use/scripts/first-look.mjs" http://localhost:8800/
```

It needs Playwright in the project you run it from. It opens the page three ways (normal,
slow, with its data blocked), wide and phone-sized, and types into the first field before the
page is ready. It prints lines marked `CHECK` with the evidence, and saves screenshots.

A `CHECK` line is a lead, not a verdict. "0 results" may be true. Look at the screenshot, and
reproduce it before you call it a finding. No script can tell you whether the page makes
sense: do Step 3 by hand.

**On the published address, look for files that are only missing there.** GitHub Pages does not
serve `.md` files, for one, so an example can work on every laptop and fail for every visitor.

## Step 3: Do the task once, as them

Use only what the screen says. Try the example first, then your own input, then leave and come
back. At each step answer the row, and quote the words on screen:

| Ask | It fails when |
|---|---|
| Is it ready? | A blank, a zero or an empty list appears before the answer does |
| Is this mine or a sample? | The sample is unlabelled, labelled only in the footer, or has dates that have passed |
| Why does it say that? | A score, a verdict or an all-clear appears with no input, or with no word on how it was made |
| What do I do? | The first control is below an explanation, or needs data a newcomer cannot invent |
| Can I read it, does it fit? | Needed text is under 14px or pale, or the first view is cut off with no way to fit it |
| What happens to what I typed? | It is replaced while loading, or the page is silent on whether it is stored or sent |
| What now? | The result is the end of the road |
| Can I get back to it? | Saved work, or a favourite, is harder to find than on the first visit |

Then check the way in: does the catalogue card describe **this first screen**, and does a
search in a visitor's own words find it? Try the long form, a synonym, a misspelling, and the
other language if the audience has one.

## Step 4: Report, worst first

Order by harm, not by effort:

| Rank | What it is | Example |
|---|---|---|
| 1. Misleads | The page states something it does not know | An all-clear before any feed answered |
| 2. Blocks | The first success is out of reach | The featured example does not load |
| 3. Confuses | They get there, but unsure | A sample that looks like their own data |
| 4. Tires | It works and it is work | Pale 11px labels |

Each finding: where, in which condition, the words on screen, who it hurts, and the fix. State
what you did not test. One browser visit is one browser visit.

## Step 5: Fix (only when asked)

Fix rank 1 before anything else, and prefer the smallest honest change: the right words in the
right place beat a new component. In the Neorgon repos read `reference/neorgon.md` first: the
loading, failure and sample patterns already exist there.

Then run Step 2 again, and add a test for each rank 1 fix. The test should fail on the old
page, for example "with every feed blocked, the banner does not say clear".

## Which of two reasonable options

| Tempting | Better, and why |
|---|---|
| Hide the page until everything has loaded | Show the task at once and label only the part that waits. A slow source should cost one panel |
| A skeleton with no words | Name what is loading. Grey bars look the same broken or busy |
| On failure, clear the panel | Keep the last reading with its time. Old and dated beats nothing |
| Middle values as form defaults | Unset. A default that feeds a score is an answer nobody gave |
| Remove the sample so nothing can mislead | Label it. A good sample is the fastest way to understand a tool |
| A tour or a tooltip | Fix the first screen. A tour is an apology for it |
| "This is not advice" in the footer | Say how the result was made, beside the result |

## Invariants

- Never call something empty, clear or zero until its source has answered.
- Never show a judgement that no input supports.
- Reproduce every finding before changing code for it.
- Ask before adding analytics. A tool that promises data stays local has already answered.
- Do not submit forms, sign in or enter real personal data on a live site while reviewing it.
