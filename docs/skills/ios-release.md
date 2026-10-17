# ios-release

Prepare an iOS release and make its remaining launch work verifiable.

## What it does

The skill reconciles an app's tested binary, screenshots, store listing and Apple
processing state. Every completion claim points to evidence for that release.
An uploaded build is only one stage; it does not establish TestFlight availability,
a finished privacy label or a public launch.

## When to reach for it

Type `/ios-release`, use `$ios-release` in Codex, or let the agent reach for it when
a task fits. Use it to prepare a first launch, upload an increment or review launch
pendings. For a feature implementation, use the app's normal development workflow;
for a human-only setup walkthrough, use [wizard](wizard.md).

## The release boundary

| Requested outcome | Where the work stops |
|---|---|
| Prepare the listing | Reviewed copy, current screenshots and a concrete checklist |
| Upload to TestFlight | A processed build available to the intended testers |
| Submit for review | Apple's confirmed submission state |
| Release publicly | The authorized release and verified storefront state |

Existing authorization carries forward. A question should identify a missing
choice or declaration, after the work needed to make it concrete is finished.
Private contact data stays separate from public support pages.

## It's working if

- You can identify the version and build that passed the reported checks.
- Store screenshots show the app that is actually being distributed.
- A failed or partial upload resumes without duplicate builds or lost assets.
- The remaining list distinguishes device checks, account declarations and future features.
- You know exactly what was published, what is in TestFlight and what still needs review.
