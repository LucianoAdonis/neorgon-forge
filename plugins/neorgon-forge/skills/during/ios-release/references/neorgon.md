# Neorgon workspace integration

Apply only when an ancestor of the target project contains `PROJECTS.md` and
`tooling/ios-release/release.mjs`. Otherwise use the project's existing release tools
and the portable evidence guide.

The workspace root owns `tooling/ios-release/`; projects are independent repositories.
Read that toolkit's `README.md` for its current supported commands, and
`docs/operations/ios-release.md` at the workspace root for the operator guide.
Locate the root from the project, not from the installed skill path.

The toolkit takes a per-release JSON config. Relative paths resolve against that
config, including the project directory used to load credentials. `check` is local;
`status` reads Apple; mutation commands plan by default and require `--apply`.
Using `--apply` expresses an already authorized action, not a substitute for authority.

Naninani's config is an example in `projects/yomu-ios/docs/app-store/1.0.2/release.json`,
not a default for another app. Never reuse its bundle IDs, app IDs, private contact,
team, policy, age answers or target territories without checking the new project.
The reusable archive checker takes explicit expected identities and examines every
app extension, and an embedded watch app with `--watch-bundle-id`. A wrapper app may
also need checks for its shared engine/data revision.

iPhone Duo: before archiving with the iOS 27.1 SDK or later, run
`tooling/ios-release/duo-audit.py projects/<app>` and read
`docs/references/iphone-duo.md` at the workspace root; each app's triage is in
`docs/reviews/<app>/`.

The toolkit can stage a first listing, upload verified screenshots, configure an
initial free release, select an already processed build, and assign it with testing
notes to an existing internal group. It does not accept
agreements, publish App Privacy, submit App Review or release the app. Report those
states from App Store Connect and finish them only when actually authorized and accessible.
