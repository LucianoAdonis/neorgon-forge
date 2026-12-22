# first-use

A page seen the way a newcomer sees it, before a newcomer does.

## What it does

`first-use` opens a page on a slow connection, with its data blocked, and on a phone, types
into it before it is ready, then walks the first task by hand. It reports what misleads first,
what blocks next, and what merely tires last.

The defining constraint is that a page may not state what it does not know yet. Most first-use
damage is a true-looking answer that arrived before the data did.

## When to reach for it

Type `/first-use`, or the agent reaches for it when you ask for a review as a new user, or
before a site is published.

Reach for it when the first screen changes, when an outside feed is involved, or when people
say they do not get it. Hierarchy and visual polish are a design review, not this. For the
words alone use [voicecheck](voicecheck.md).

## Slow and broken are where it looks

The defects it is after last a second, or need a failing network. On the machine that built the
page they do not exist. The script makes those conditions on purpose, and prints leads, not
verdicts: "0 results" is sometimes true.

## It's working if

- Every finding names the condition it appeared in and quotes the words on screen.
- The first finding is the one that misleads, not the one that is easiest to fix.
- It says what it did not test.
- Each misleading state that was fixed has a test that fails on the old page.
