---
name: ios-release
description: "Prepare and verify an iOS app release, from an existing Xcode project through App Store listing assets, signing and TestFlight. Use when preparing an Apple release. Triggers on: “prepare the iOS launch”, “upload the next TestFlight build”, “what is left before App Review”, or a reusable Apple release checklist. Reconciles local artifacts with App Store Connect so an uploaded build is not confused with a tested or publicly released app. Not for implementing app features, general website deployment, Android releases or a future app idea without a release task."
user-invocable: true
license: MIT
---

# iOS release

Carry the requested release stage through to verified evidence. Prevent a successful upload from hiding a stale extension version, missing public policy page or incomplete App Store draft.

## Procedure

1. Read the app's release guide, backlog, project settings and current git state. Identify the bundle IDs, app ID, version/build, device families, locale, selected Xcode and existing signing path. Preserve work already done and decisions already authorized. For a Neorgon workspace, read [references/neorgon.md](references/neorgon.md).
2. Reconcile the local package with the current App Store record. A build number must be unused for that marketing version. Check draft state, uploaded builds, selected build, localization, screenshots, pricing, territory availability and internal beta groups. Report states, not private contact fields or credentials.
3. Complete the work needed for the requested stage. Use [references/release-evidence.md](references/release-evidence.md) to distinguish code checks, listing evidence, device tests and declarations. Verify Apple requirements against current official documentation when a rule or API shape matters. Keep existing project paths; use `.forge/ios-release/` only for disposable working notes when there is no project convention.
4. Prepare a concrete package before any missing decision is requested: actual screenshots, exact copy, public support/privacy URLs, archive identity and remaining declarations. Use existing authorization for the next action. Preparing a draft, uploading to TestFlight, submitting to review and releasing publicly are separate actions; do only those covered by the user's request.
5. Execute authorized actions with the project's tools. Prefer bounded, resumable operations: reread remote state after partial failures, reuse completed screenshot reservations and builds, and stop on a conflicting identity or unexpected draft state. Do not loop blindly after an upload timeout or increment the build merely because processing is slow.
6. Verify the result from the receiving service. Confirm deployed pages, screenshot processing, build processing and internal testing availability separately. Update the existing release checklist with version/build, source revisions, check results, artifact paths and exact remaining user steps.

## Choose the evidence that answers the claim

| Claim | Evidence required |
|---|---|
| The fix works | Relevant unit/UI regression or a direct observable check |
| This archive is the tested release | Version, build, bundle IDs, extensions, device families and shared resource revision match |
| Signing is correct | Signed export, expected entitlements/profiles, strict code-sign verification |
| TestFlight is ready | Apple reports a valid processed build and the intended internal group can test it |
| Screenshots are ready | Real current app captures, dimensions and hashes verified, Apple assets complete |
| Privacy is complete | Implementation review, live accurate policy, App Privacy answer published |
| The app is public | Store release state and actual storefront availability, not upload success |

Simulator checks cannot establish physical microphone quality, audible pronunciation, VoiceOver usability or device extension memory limits. Keep those acceptance items visible; continue unrelated release work.

## Invariants

- Keep private review contacts, credentials, signing assets and raw service responses out of tracked/public output. Use a public support alias independently of Apple's private review contact.
- Inspect app and extension Info.plists inside the archive. Build-setting values alone do not prove the packaged values.
- Derive privacy and age answers from the shipped implementation and content. Never copy another app's “Data Not Collected” answer or sign an unknown rights/compliance declaration.
- Use actual app UI for store screenshots, then verify uploaded order and processing. Do not fabricate UI or silently overwrite someone else's remote assets.
- Preserve the user's release boundary and existing authorization. Ask only for a concrete missing decision, login or attestation that the available evidence cannot resolve.
